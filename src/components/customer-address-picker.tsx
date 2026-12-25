import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Building2, Home, MapPin, Monitor, Navigation, Pencil, Search } from "lucide-react";
import { AddressMap, type MapPosition } from "@/components/address-map";
import { useCustomerPreferences } from "@/components/customer-preferences";
import { listCustomerAddresses, prepareCustomerAddress, saveAddressDetails, selectCustomerAddress } from "@/lib/address-book.functions";
import { suggestAddress } from "@/lib/location.functions";
import { freshAddressCoordinates, type SavedCustomerAddress } from "@/lib/address-book";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel, AlertDialogFooter } from "@/components/ui/alert-dialog";

type Draft = { id?: string; address: string; city: string; building_type: "house" | "apartment" | "office" | "other"; floor: string; door: string; notes: string; label: string; latitude: number | null; longitude: number | null };
export function CustomerAddressPicker({ address, onSave }: { address: string; onSave: (city: string, address: string) => void }) {
  const { t } = useCustomerPreferences(); const client = useQueryClient();
  const [step, setStep] = useState<"list" | "search" | "building" | "details" | "map">("list");
  const [text, setText] = useState(""); const [debounced, setDebounced] = useState(""); const [selected, setSelected] = useState<{ id: string; address: string } | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null); const [position, setPosition] = useState<MapPosition | null>(null); const [error, setError] = useState("");
  const [locating, setLocating] = useState(false); const token = useRef("");
  const [locationConsent, setLocationConsent] = useState(false);
  const list = useServerFn(listCustomerAddresses); const suggest = useServerFn(suggestAddress); const prepare = useServerFn(prepareCustomerAddress); const persist = useServerFn(saveAddressDetails); const select = useServerFn(selectCustomerAddress);
  const addresses = useQuery({ queryKey: ["customer-addresses"], queryFn: () => list(), staleTime: 60000, retry: false });
  const displayed = addresses.data?.find((a) => a.address === address);
  const shownPosition = position ?? (displayed ? freshAddressCoordinates(displayed) : null);
  useEffect(() => {
    if (step !== "search" || selected || text.trim().length < 3) { setDebounced(""); return; }
    const timer = setTimeout(() => { if (!token.current) token.current = crypto.randomUUID(); setDebounced(text.trim()); }, 350);
    return () => clearTimeout(timer);
  }, [text, selected, step]);
  const suggestions = useQuery({ queryKey: ["address-suggestions", debounced, token.current], queryFn: () => suggest({ data: { input: debounced, sessionToken: token.current } }), enabled: step === "search" && !selected && debounced.length >= 3, staleTime: 60000, retry: false, refetchOnWindowFocus: false });
  function accepted(row: SavedCustomerAddress) {
    client.setQueryData(["saved-address"], { saved_address: row.address, saved_city: row.city });
    void client.invalidateQueries({ queryKey: ["customer-addresses"] });
    onSave(row.city, row.address);
  }
  const choose = useMutation({ mutationFn: select, onSuccess: accepted, onError: (cause) => setError(cause.message) });
  const save = useMutation({ mutationFn: persist, onSuccess: accepted, onError: (cause) => setError(cause.message) });
  const resolve = useMutation({ mutationFn: prepare, onSuccess: (choice) => {
    setDraft((prev) => ({ ...(prev?.id ? { id: prev.id } : {}), address: choice.address, city: choice.city, building_type: prev?.building_type ?? "house", floor: prev?.floor ?? "", door: prev?.door ?? "", notes: prev?.notes ?? "", label: prev?.label ?? "Dom", latitude: choice.latitude, longitude: choice.longitude }));
    setPosition({ lat: choice.latitude, lng: choice.longitude }); setStep(step === "map" && draft ? "details" : "building"); token.current = "";
  }, onError: (cause) => { setError(cause.message); token.current = ""; } });
  const busy = save.isPending || resolve.isPending || choose.isPending || locating;
  function edit(row: SavedCustomerAddress) {
    const coords = freshAddressCoordinates(row);
    setDraft({ id: row.id, address: row.address, city: row.city, building_type: row.building_type === "apartment" || row.building_type === "office" || row.building_type === "other" ? row.building_type : "house", floor: row.floor, door: row.door, notes: row.notes, label: row.label, latitude: coords?.lat ?? null, longitude: coords?.lng ?? null });
    setPosition(coords); setError(""); setStep("details");
  }
  function locate() {
    setError(""); setLocationConsent(true);
  }
  function requestLocation() {
    if (step === "list") setDraft(null);
    setError(""); if (!navigator.geolocation) { setError("Lokacija nije dostupna. Unesi adresu pretragom."); return; }
    setLocating(true); navigator.geolocation.getCurrentPosition((result) => {
      setLocating(false); const p = { lat: result.coords.latitude, lng: result.coords.longitude }; setPosition(p); resolve.mutate({ data: { position: p } });
    }, (cause) => { setLocating(false); setError(cause.code === 1
      ? "Pristup lokaciji je blokiran. U postavkama ove stranice u pregledniku dopusti lokaciju i provjeri da su lokacijske usluge uređaja uključene. Zatim pokušaj ponovno."
      : cause.code === 3 ? "Traženje lokacije traje predugo. Pokušaj ponovno ili unesi adresu pretragom."
      : "Trenutačnu lokaciju nije moguće odrediti. Provjeri lokacijske usluge uređaja ili unesi adresu pretragom."); }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  }
  const feedback = <>{error && <p role="alert" className="mt-4 text-sm text-destructive">{t(error)}</p>}{busy && <p role="status" className="mt-4 text-sm text-muted-foreground">{t("Učitavam adresu…")}</p>}</>;
  const back = <button type="button" disabled={busy} aria-label={t("Natrag na adrese")} onClick={() => { setError(""); setStep(step === "details" ? "building" : "list"); }} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary focus-visible:outline-2 focus-visible:outline-ring"><ArrowLeft className="size-5" /></button>;
  return <div className="flex h-full flex-col overflow-hidden bg-background text-foreground">
    <AlertDialog open={locationConsent} onOpenChange={setLocationConsent}>
      <AlertDialogContent className="max-w-[calc(100%-2rem)] rounded-3xl sm:max-w-md">
        <AlertDialogTitle>{t("Dopusti pristup lokaciji")}</AlertDialogTitle>
        <AlertDialogDescription>{t("Lokaciju uređaja koristimo za pronalazak tvoje adrese. Nakon nastavka preglednik može zatražiti dopuštenje. Adresa se sprema tek kada je potvrdiš.")}</AlertDialogDescription>
        <AlertDialogFooter><AlertDialogCancel>{t("Ne sada")}</AlertDialogCancel><AlertDialogAction onClick={requestLocation}>{t("Nastavi i dopusti lokaciju")}</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    {(step === "list" || step === "building" || step === "map") && <div className="relative min-h-56 flex-1"><AddressMap position={shownPosition} onMove={setPosition} />{step !== "list" && <div className="absolute left-5 top-5">{back}</div>}<Button variant="secondary" size="icon" disabled={busy} aria-label={t("Trenutačna lokacija")} onClick={locate} className="absolute bottom-6 right-5 rounded-full"><Navigation className="size-5" /></Button></div>}
    <div className={cn("overflow-y-auto px-5 pb-7 pt-6 sm:px-7", (step === "list" || step === "building" || step === "map") && "relative -mt-4 max-h-[58%] rounded-t-[2rem] bg-background")}>
      {step === "list" ? <>
        <div aria-hidden="true" className="mx-auto mb-5 h-1 w-12 rounded-full bg-border" />
        <h2 className="text-2xl font-extrabold">{t("Odaberi adresu")}</h2><p className="mt-2 text-sm text-muted-foreground">{t("Adresa određuje lokalnu ponudu.")}</p>
        <button type="button" disabled={busy} onClick={locate} className="mt-5 flex min-h-16 w-full items-center gap-4 text-left font-semibold"><Navigation className="size-6 shrink-0" />{t("Trenutačna lokacija")}</button>
        {addresses.isPending && <p role="status">{t("Učitavam spremljene adrese…")}</p>}
        {addresses.error && <div role="alert"><p>{t("Adrese nije moguće učitati. Pokušaj ponovno.")}</p><Button variant="outline" onClick={() => void addresses.refetch()}>{t("Pokušaj ponovno")}</Button></div>}
        {addresses.data?.length === 0 && <p className="py-4 text-sm text-muted-foreground">{t("Još nema spremljenih adresa.")}</p>}
        {addresses.data?.map((row) => <div key={row.id} className="flex items-center gap-3 border-b border-border py-4"><Home className="size-6 shrink-0" /><button type="button" disabled={busy} onClick={() => choose.mutate({ data: { id: row.id } })} className="min-h-12 min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-ring"><strong className="block">{t(row.label)}</strong><span className="block text-sm text-muted-foreground">{row.address}</span></button><Button variant="secondary" size="icon" disabled={busy} aria-label={`${t("Uredi adresu")}: ${row.label}`} onClick={() => edit(row)} className="shrink-0 rounded-full"><Pencil className="size-4" /></Button></div>)}
        {feedback}<Button disabled={busy} className="mt-6 min-h-12 w-full rounded-full" onClick={() => { setDraft(null); setPosition(null); setText(""); setSelected(null); setError(""); setStep("search"); }}>{t("Dodaj novu adresu")}</Button>
      </> : step === "search" ? <>
        <div className="flex items-center gap-3">{back}<div className="relative min-w-0 flex-1"><Search className="absolute left-4 top-3.5 size-5 text-muted-foreground" /><Input aria-label={t("Ulica, kućni broj i grad")} placeholder={t("Ulica, kućni broj i grad")} value={text} maxLength={180} disabled={busy} onChange={(e) => { setText(e.target.value); setSelected(null); setError(""); }} className="h-12 rounded-full pl-11" /></div></div>
        <h2 className="mt-7 text-xl font-bold">{t("Pronađi svoju adresu")}</h2>
        {suggestions.isFetching && debounced === text.trim() && <p role="status" className="mt-6">{t("Tražim prijedloge…")}</p>}
        {suggestions.error && <p role="alert" className="mt-5 text-sm">{t("Prijedloge nije moguće učitati. Pokušaj ponovno.")}</p>}
        {debounced === text.trim() && !selected && <div aria-label={t("Prijedlozi adresa")}>{suggestions.data?.map((choice) => <button key={choice.id} type="button" onClick={() => { setSelected(choice); setText(choice.address); setError(""); }} className="flex min-h-20 w-full items-start gap-4 py-5 text-left focus-visible:outline-2 focus-visible:outline-ring hover:bg-secondary"><MapPin className="size-6 shrink-0" /><span className="font-semibold">{choice.address}</span></button>)}</div>}
        {!suggestions.isFetching && suggestions.data?.length === 0 && text.length >= 3 && <p className="mt-5 text-sm text-muted-foreground">{t("Nema prijedloga. Dodaj grad i kućni broj.")}</p>}
        {selected && <p className="mt-7 flex items-start gap-3 font-semibold"><MapPin className="size-5 shrink-0" />{selected.address}</p>}
        <p className="mt-6 text-xs text-muted-foreground">{t("Pretragu adrese omogućuje Google Maps")}</p>
        <button type="button" onClick={() => { setError(""); setStep("map"); }} className="mt-7 w-full rounded-2xl bg-secondary p-5 text-left font-semibold text-primary">{t("Ne nalaziš adresu? Odaberi na karti.")}</button>
        {feedback}<Button disabled={busy || text.trim().length < 4} className="mt-7 min-h-12 w-full rounded-full" onClick={() => resolve.mutate({ data: selected ? { placeId: selected.id, sessionToken: token.current || (token.current = crypto.randomUUID()) } : { address: text } })}>{t("Nastavi")}</Button>
      </> : step === "map" ? <><h2 className="text-2xl font-extrabold">{t("Označi ulaz")}</h2><p className="mt-3 text-muted-foreground">{t("Pomakni kartu tako da oznaka bude na ulazu.")}</p>{feedback}<Button className="mt-6 min-h-12 w-full rounded-full" disabled={busy || !position} onClick={() => { if (position) resolve.mutate({ data: { position } }); }}>{t("Potvrdi lokaciju")}</Button></> : step === "building" ? <>
        <h2 className="text-2xl font-extrabold">{t("Odaberi vrstu zgrade")}</h2><p className="mt-3 text-muted-foreground">{draft?.address}</p>
        <div className="mt-6 grid grid-cols-2 gap-3">{([{ value: "house", label: "Kuća", icon: Home }, { value: "apartment", label: "Stan", icon: Building2 }, { value: "office", label: "Ured", icon: Monitor }, { value: "other", label: "Ostalo", icon: MapPin }] as const).map((item) => <button key={item.value} type="button" onClick={() => { if (draft) setDraft({ ...draft, building_type: item.value }); setStep("details"); }} className="min-h-24 rounded-2xl border border-border bg-card p-4 text-left focus-visible:outline-2 focus-visible:outline-ring"><item.icon className="mb-4 size-6" /><strong>{t(item.label)}</strong></button>)}</div>{feedback}
      </> : draft ? <>
        <div className="flex items-center gap-3">{back}<h2 className="flex-1 text-center text-xl font-bold">{t("Detalji adrese")}</h2><span className="size-11" /></div>
        <p className="mt-7 flex items-start gap-3"><Home className="size-6 shrink-0" /><span><strong className="block">{draft.address}</strong><span className="mt-1 block text-sm text-muted-foreground">{draft.city}</span></span></p>
        <form onSubmit={(e) => { e.preventDefault(); if (!busy) { setError(""); save.mutate({ data: draft }); } }} className="mt-7 space-y-6">
          <div className="grid grid-cols-2 gap-4"><label className="space-y-2 text-sm text-muted-foreground"><span>{t("Kat")}</span><Input value={draft.floor} maxLength={30} onChange={(e) => setDraft({ ...draft, floor: e.target.value })} className="h-14" /></label><label className="space-y-2 text-sm text-muted-foreground"><span>{t("Broj vrata")}</span><Input value={draft.door} maxLength={30} onChange={(e) => setDraft({ ...draft, door: e.target.value })} className="h-14" /></label></div>
          <label className="block space-y-2 text-sm text-muted-foreground"><span>{t("Dodatne informacije")}</span><Input value={draft.notes} maxLength={500} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} className="h-16" /></label>
          <h3 className="text-2xl font-extrabold">{t("Označi ulaz")}</h3><p className="text-sm text-muted-foreground">{t("Oznaka olakšava pronalazak ulaza.")}</p><div className="relative h-44 overflow-hidden rounded-2xl"><AddressMap position={position} onMove={setPosition} /><Button type="button" variant="secondary" onClick={() => setStep("map")} className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full">{t("Pomakni oznaku")}</Button></div>
          <h3 className="text-2xl font-extrabold">{t("Dodaj naziv")}</h3><label className="block space-y-2"><span className="text-sm text-muted-foreground">{t("Naziv adrese")}</span><Input required value={draft.label} maxLength={60} onChange={(e) => setDraft({ ...draft, label: e.target.value })} /></label><div className="flex gap-3">{["Dom", "Posao"].map((label) => <Button type="button" key={label} variant="secondary" className="rounded-full" onClick={() => setDraft({ ...draft, label })}>{t(label)}</Button>)}</div>
          {feedback}<Button type="submit" disabled={busy} className="min-h-12 w-full rounded-full">{t("Spremi adresu")}</Button>
        </form>
      </> : null}
      <p className="mt-5 text-center text-[10px] text-muted-foreground"><a href="https://maps.google.com/help/terms_maps/" target="_blank" rel="noreferrer" className="underline">Google Maps</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer" className="underline">{t("Privatnost")}</a></p>
    </div>
  </div>;
}
