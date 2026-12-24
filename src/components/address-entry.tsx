import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { findAddress, resolveAddress, saveCustomerAddress, suggestAddress } from "@/lib/location.functions";
import { cityFromGuestAddress } from "@/lib/location";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function AddressEntry({ signedIn, initialAddress, onSave, onEditingChange }: {
  signedIn: boolean; initialAddress: string; onSave: (city: string, address: string) => void;
  onEditingChange?: (editing: boolean) => void;
}) {
  const [text, setText] = useState(initialAddress);
  const [debounced, setDebounced] = useState("");
  const [selected, setSelected] = useState<{ id: string; address: string } | null>(null);
  const [error, setError] = useState("");
  const token = useRef("");
  const suggest = useServerFn(suggestAddress);
  const resolve = useServerFn(resolveAddress);
  const find = useServerFn(findAddress);
  const persist = useServerFn(saveCustomerAddress);
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!signedIn || selected || text.trim().length < 3) { setDebounced(""); return; }
    const timer = setTimeout(() => {
      if (!token.current) token.current = crypto.randomUUID();
      setDebounced(text.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [text, signedIn, selected]);
  const suggestions = useQuery({
    queryKey: ["address-suggestions", debounced, token.current],
    queryFn: () => suggest({ data: { input: debounced, sessionToken: token.current } }),
    enabled: signedIn && debounced.length >= 3 && !selected,
    staleTime: 60000, gcTime: 300000, retry: false, refetchOnWindowFocus: false,
  });
  const save = useMutation({
    mutationFn: async () => {
      if (!signedIn) {
        const city = cityFromGuestAddress(text);
        if (!city) throw new Error("Upiši ulicu, kućni broj i grad, npr. Ilica 13, Zagreb.");
        return { city, address: text.trim() };
      }
      if (selected) {
        try {
          if (!token.current) token.current = crypto.randomUUID();
          const choice = await resolve({ data: { id: selected.id, sessionToken: token.current } });
          return await persist({ data: { city: choice.city, address: choice.address } });
        }
        finally { token.current = ""; }
      }
      const choices = await find({ data: { address: text.trim() } });
      if (choices.length !== 1 || !choices[0]) throw new Error("Odaberi prijedlog ili dopuni ulicu, kućni broj i grad.");
      return persist({ data: { city: choices[0].city, address: choices[0].address } });
    },
    onSuccess: (choice) => {
      if (signedIn) queryClient.setQueryData(["saved-address"], { saved_address: choice.address, saved_city: choice.city });
      onSave(choice.city, choice.address);
    },
    onError: (cause) => setError(cause.message),
  });
  const showSuggestions = signedIn && !selected && debounced === text.trim() && debounced.length >= 3;
  return <form onSubmit={(event) => { event.preventDefault(); if (!save.isPending) { setError(""); save.mutate(); } }} className="space-y-3 text-card-foreground">
    <Input aria-label="Ulica, kućni broj i grad" placeholder="Npr. Ilica 13, Zagreb" value={text} required minLength={4} maxLength={180} disabled={save.isPending} onChange={(event) => { setText(event.target.value); setSelected(null); setError(""); onEditingChange?.(true); }} className="h-12 bg-card" />
    {showSuggestions && suggestions.isFetching && <p role="status" className="text-xs">Tražim prijedloge…</p>}
    {showSuggestions && suggestions.error && <p role="alert" className="text-xs">{suggestions.error.message}</p>}
    {showSuggestions && suggestions.data && <div aria-label="Prijedlozi adresa" className="rounded-xl border border-border bg-card p-1">
      {suggestions.data.length ? suggestions.data.map((choice) => <button type="button" key={choice.id} onClick={() => { setSelected(choice); setText(choice.address); setError(""); }} className="block min-h-11 w-full rounded-lg px-3 py-3 text-left text-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">{choice.address}</button>) : <p role="status" className="p-3 text-xs">Nema prijedloga. Dodaj grad i kućni broj.</p>}
    </div>}
    {selected && <p className="text-xs">Adresa odabrana. Potvrdi gumbom „Spremi”.</p>}
    {error && <p role="alert" className="text-xs">{error}</p>}
    <Button type="submit" disabled={save.isPending || text.trim().length < 4} className={`h-12 w-full rounded-xl ${signedIn ? "" : "bg-card text-primary hover:bg-secondary"}`}>{signedIn ? (save.isPending ? "Spremam…" : "Spremi") : (save.isPending ? "Prikazujem…" : "Prikaži ponudu")}</Button>
    {signedIn ? <p className="text-center text-[10px] text-muted-foreground">Pretragu adrese omogućuje Google Maps</p> : <p className="text-center text-xs text-primary-foreground">Gosti: ponuda prema upisanom gradu, bez Google provjere. <Link to="/auth" className="underline">Prijavi se za prijedloge adresa</Link></p>}
  </form>;
}