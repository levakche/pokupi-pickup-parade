import { useEffect, useState } from "react";
import { getRouteApi, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCustomerSession } from "@/hooks/use-customer-session";
import { ArrowLeft, ChevronRight, CircleHelp, CreditCard, FileText, LockKeyhole, LogOut, Mail, MapPin, ReceiptText, ShieldCheck, Smartphone, Settings2, Trash2, UserRound } from "lucide-react";


import { CustomerBottomNav } from "@/components/customer-shell";
import { Button } from "@/components/ui/button";
import { CustomerSettings, useCustomerPreferences } from "@/components/customer-preferences";
import { CustomerAddressPicker } from "@/components/customer-address-picker";
import { useCustomerAddress } from "@/hooks/use-customer-address";
import { ChangePassword } from "@/components/change-password";
import { CustomerHelp } from "@/components/customer-help";


export function CustomerProfile() {
  const { t } = useCustomerPreferences();
  const { view } = getRouteApi("/profil").useSearch();
  const isSignedIn = useCustomerSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [account, setAccount] = useState<{ name: string; email: string } | null>(null);
  const [profileError, setProfileError] = useState("");
  const savedAddress = useCustomerAddress();
  const [addressRound, setAddressRound] = useState(0);
  useEffect(() => {
    let active = true;
    if (!isSignedIn) {
      setAccount(null);
      return;
    }
    async function load() {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        if (active) setProfileError("Profil nije moguće učitati.");
        return;
      }
      const { data: profile, error: readError } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", data.user.id)
        .maybeSingle();
      if (!active) return;
      if (readError) setProfileError("Ime profila nije moguće učitati.");
      setAccount({ name: profile?.display_name || "Korisnik", email: data.user.email ?? "" });
    }
    void load();
    return () => {
      active = false;
    };
  }, [isSignedIn]);
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) {
      setProfileError("Odjava nije uspjela. Pokušaj ponovno.");
      return;
    }
    await navigate({ to: "/auth", replace: true });
  }

  const rowClass = "flex min-h-20 w-full items-center gap-4 border-b border-border/60 py-5 text-left text-base transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring";
  const isPaymentDetail = view === "payment-card" || view === "payment-test";
  const isSettingDetail = view === "language" || view === "appearance" || view === "payments" || isPaymentDetail;
  const isTopLevel = view === "account" || view === "settings" || view === "help" || view === "payments" || view === "addresses";
  const back = <Link to="/profil" search={isPaymentDetail ? { view: "payments" } : isTopLevel ? {} : isSettingDetail ? { view: "settings" } : { view: "account" }} aria-label={t(isPaymentDetail ? "Natrag na plaćanja" : isTopLevel ? "Natrag na profil" : isSettingDetail ? "Natrag na postavke" : "Natrag na račun")} className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary"><ArrowLeft className="size-5" /></Link>;
  if (isSignedIn && (view === "help" || view === "help-other" || view === "help-requests")) return <CustomerHelp view={view} />;
  return (
    <div className={`min-h-screen bg-background text-foreground ${view === "payment-card" ? "pb-10" : "pb-28"}`}>
      {!view && <div className="bg-primary text-primary-foreground"><div className="mx-auto max-w-3xl px-5 pb-10 pt-6 sm:px-8"><div className="flex justify-end"><Link to="/profil" search={{ view: "help" }} className="rounded-full border border-primary-foreground/30 bg-primary-foreground/15 px-5 py-3 text-sm font-semibold">{t("Pomoć")}</Link></div><p className="mt-8 text-3xl font-extrabold tracking-tight">{isSignedIn ? ` ${t("Bok")}, ${account?.name ?? "…"}!` : "Bok!"}</p></div></div>}
      <main className={view ? "mx-auto max-w-3xl px-5 py-6 sm:px-8" : "relative mx-auto -mt-5 max-w-3xl rounded-t-3xl bg-card px-5 pb-8 pt-7 sm:px-8"}>
        {profileError && <p role="alert" className="mb-4 text-sm text-destructive">{profileError}</p>}
        {view && <div className="mb-7 grid grid-cols-[2.75rem_1fr_2.75rem] items-center gap-3">{back}<h1 className="text-center text-xl font-bold">{view === "password" ? t("Promijeni lozinku") : view === "addresses" ? t("Moje adrese") : view === "payment-card" ? t("Dodaj novu karticu") : view === "payment-test" ? t("Testno plaćanje") : view === "payments" ? t("Plaćanja") : view === "language" ? t("Jezik") : view === "appearance" ? t("Izgled") : view === "settings" ? t("Postavke aplikacije") : view === "account" ? t("Račun") : view === "phone" ? "Telefonski broj" : view === "invoice" ? "Podaci za račun" : view === "delete" ? "Brisanje računa i podataka" : "Pomoć i podrška"}</h1></div>}
        {!isSignedIn ? <div className="py-8"><h1 className="text-3xl font-bold">Tvoj profil</h1><p className="mt-3 text-muted-foreground">Prijavi se za upravljanje svojim računom.</p><Button asChild className="mt-6 min-h-12 rounded-full"><Link to="/auth">{t("Prijava")}</Link></Button></div> : !view ? <>
          <h1 className="text-3xl font-extrabold">{t("Profil")}</h1>
          <Link to="/narudzbe" search={{ tab: "history" }} className={rowClass}><ReceiptText className="size-6 shrink-0" /><span className="flex-1">{t("Povijest narudžbi")}</span><span className="rounded-full bg-secondary px-3 py-2 text-xs font-semibold">{t("Prikaži")}</span></Link>
          <Link to="/profil" search={{ view: "account" }} className={rowClass}><UserRound className="size-6 shrink-0" /><span className="flex-1">{t("Račun")}</span><ChevronRight className="size-5 text-muted-foreground" /></Link>
          <Link to="/profil" search={{ view: "addresses" }} className={rowClass}><MapPin className="size-6 shrink-0" /><span className="flex-1">{t("Moje adrese")}</span><ChevronRight className="size-5 text-muted-foreground" /></Link>
          <Link to="/profil" search={{ view: "payments" }} className={rowClass}><CreditCard className="size-6 shrink-0" /><span className="flex-1">{t("Plaćanja")}</span><ChevronRight className="size-5 text-muted-foreground" /></Link>
          <Link to="/pravila-privatnosti" className={rowClass}><ShieldCheck className="size-6 shrink-0" /><span className="flex-1">{t("Privatnost")}</span><ChevronRight className="size-5 text-muted-foreground" /></Link>
          <Link to="/profil" search={{ view: "settings" }} className={rowClass}><Settings2 className="size-6 shrink-0" /><span className="flex-1">{t("Postavke aplikacije")}</span><ChevronRight className="size-5 text-muted-foreground" /></Link>
          <Link to="/profil" search={{ view: "help" }} className={rowClass}><CircleHelp className="size-6 shrink-0" /><span className="flex-1">{t("Pomoć i podrška")}</span><ChevronRight className="size-5 text-muted-foreground" /></Link>
        </> : view === "account" ? <>
          <div className={rowClass}><UserRound className="size-6 shrink-0" /><span className="min-w-0 break-words font-semibold">{account?.name ?? "Učitavanje profila…"}</span></div>
          <div className={rowClass}><Mail className="size-6 shrink-0" /><span className="min-w-0 break-all font-semibold">{account?.email ?? "Učitavanje e-adrese…"}</span></div>
          <Link to="/profil" search={{ view: "password" }} className={rowClass}><LockKeyhole className="size-6 shrink-0" /><span className="flex-1">{t("Promijeni lozinku")}</span><ChevronRight className="size-5 text-muted-foreground" /></Link>
          <Link to="/profil" search={{ view: "phone" }} className={rowClass}><Smartphone className="size-6 shrink-0" /><span className="flex-1">{t("Telefonski broj")}</span><ChevronRight className="size-5 text-muted-foreground" /></Link>
          <Link to="/profil" search={{ view: "invoice" }} className={rowClass}><FileText className="size-6 shrink-0" /><span className="flex-1">{t("Podaci za račun")}</span><ChevronRight className="size-5 text-muted-foreground" /></Link>
          <Link to="/pravila-privatnosti" className={rowClass}><ShieldCheck className="size-6 shrink-0" /><span className="flex-1">{t("Upravljanje privatnošću")}</span><ChevronRight className="size-5 text-muted-foreground" /></Link>
          <Link to="/profil" search={{ view: "delete" }} className={rowClass}><Trash2 className="size-6 shrink-0" /><span className="flex-1">{t("Izbriši moj račun i podatke")}</span><ChevronRight className="size-5 text-muted-foreground" /></Link>
          <button type="button" onClick={() => void signOut()} className={rowClass}><LogOut className="size-6 shrink-0" /><span>{t("Odjava")}</span></button>
        </> : view === "password" ? <ChangePassword /> : view === "addresses" ? <div className="flex h-[calc(100dvh-14rem)] min-h-[30rem] flex-col overflow-hidden rounded-3xl border border-border"><CustomerAddressPicker key={addressRound} address={savedAddress.address} onSave={() => { void queryClient.invalidateQueries({ queryKey: ["saved-address"] }); setAddressRound((value) => value + 1); }} /></div> : (view === "settings" || isSettingDetail) ? <CustomerSettings view={view} /> : view === "invoice" ? <section className="space-y-5 text-sm leading-relaxed"><p>Za račun za hranu obrati se restoranu iz kojeg si naručio. Stvarno izdavanje računa i plaćanje još nisu uključeni u Pokupi.</p><p>Spremanje osobnih ili poslovnih podataka za račun još nije dostupno. Podatke s priložene slike ne koristimo kao podatke svih korisnika.</p><a href="mailto:info@fluentmedia.net?subject=Podaci%20za%20ra%C4%8Dun%20Pokupi" className="inline-flex min-h-12 items-center rounded-full bg-primary px-5 font-semibold text-primary-foreground">Kontakt za pitanja o računu</a></section>
        : view === "phone" ? <section className="space-y-5 text-sm leading-relaxed"><p>Promjena i potvrda telefonskog broja još nisu omogućene. Tvoj račun trenutačno koristi e-adresu za prijavu i obnovu lozinke.</p><Link to="/profil" search={{ view: "account" }} className="inline-flex min-h-12 items-center font-semibold text-primary">Povratak na račun</Link></section>
        : view === "delete" ? <section className="space-y-5 text-sm leading-relaxed"><p>Za zahtjev za brisanje računa i osobnih podataka pošalji poruku s e-adrese svog računa. Samo otvaranje ove stranice ne briše podatke.</p><a href="mailto:info@fluentmedia.net?subject=Zahtjev%20za%20brisanje%20Pokupi%20ra%C4%8Duna" className="inline-flex min-h-12 items-center rounded-full bg-primary px-5 font-semibold text-primary-foreground">Pošalji zahtjev za brisanje</a><Link to="/pravila-privatnosti" className="block py-3 font-semibold text-primary">Pravila privatnosti</Link></section>
        : <section className="space-y-5 text-sm leading-relaxed"><h2 className="text-xl font-bold">Kako ti možemo pomoći?</h2><p>Za pitanja o Pokupi računu kontaktiraj nas e-poštom. Za naručenu hranu obrati se restoranu.</p><a href="mailto:info@fluentmedia.net" className="inline-flex min-h-12 items-center rounded-full bg-primary px-5 font-semibold text-primary-foreground">info@fluentmedia.net</a><Link to="/uvjeti-koristenja" className="block py-3 font-semibold text-primary">Uvjeti korištenja</Link></section>}
      </main>
      {view !== "payment-card" && <CustomerBottomNav active="profile" />}
    </div>
  );
}
