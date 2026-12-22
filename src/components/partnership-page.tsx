import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Check } from "lucide-react";
import { AuthLegalBanner } from "@/components/auth-legal-banner";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { partnershipSchema } from "@/lib/partnership";
import { submitPartnership } from "@/lib/partnership.functions";

const fields = [
  { name: "ownerName", label: "Ime i prezime vlasnika", autoComplete: "name", inputMode: "text", maxLength: 100 },
  { name: "email", label: "E-adresa", autoComplete: "email", inputMode: "email", maxLength: 255 },
  { name: "oib", label: "OIB tvrtke", autoComplete: "off", inputMode: "numeric", maxLength: 11 },
  { name: "restaurantName", label: "Naziv restorana", autoComplete: "organization", inputMode: "text", maxLength: 100 },
  { name: "address", label: "Adresa sjedišta", autoComplete: "street-address", inputMode: "text", maxLength: 200 },
  { name: "iban", label: "IBAN tvrtke", autoComplete: "off", inputMode: "text", maxLength: 42 },
  { name: "monthlyOrders", label: "Koliko narudžbi zaprimate mjesečno", autoComplete: "off", inputMode: "numeric", maxLength: 7 },
] as const;
type FieldName = (typeof fields)[number]["name"];
const empty: Record<FieldName, string> = { ownerName: "", email: "", oib: "", restaurantName: "", address: "", iban: "", monthlyOrders: "" };

export function PartnershipPage() {
  const navigate = useNavigate();
  const send = useServerFn(submitPartnership);
  const [guest, setGuest] = useState(false);
  const [values, setValues] = useState(empty);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});

  // This page is for visitors without an account: signing in anywhere sends them home.
  useEffect(() => {
    const leaveIfSignedIn = (signedIn: boolean) => (signedIn ? void navigate({ to: "/", replace: true }) : setGuest(true));
    void supabase.auth.getSession().then(({ data }) => leaveIfSignedIn(Boolean(data.session)));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => leaveIfSignedIn(Boolean(session)));
    return () => data.subscription.unsubscribe();
  }, [navigate]);

  const submit = useMutation({ mutationFn: async (input: Record<FieldName, string>) => {
    const result = await send({ data: { ...input, website } });
    if (!result.ok) throw new Error("Prijavu trenutno nije moguće poslati. Pokušaj ponovno.");
  } });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = partnershipSchema.safeParse(values);
    if (!parsed.success) {
      const next: Partial<Record<FieldName, string>> = {};
      for (const issue of parsed.error.issues) { const key = issue.path[0] as FieldName; next[key] ??= issue.message; }
      setErrors(next);
      return;
    }
    setErrors({});
    submit.mutate(values);
  }

  return (
    <div className="pokupi-auth flex min-h-svh flex-col bg-background text-foreground">
      <header className="mx-auto flex h-16 w-full max-w-5xl items-center px-6">
        <Link to="/" aria-label="Povratak na početnu" className="flex size-11 items-center justify-center rounded-full"><ArrowLeft className="size-5" /></Link>
      </header>
      <main className="mx-auto w-full max-w-[460px] px-6 pb-12">
        <div className="flex justify-center py-6"><BrandLogo className="auth-wordmark" /></div>
        <h1 className="text-center text-3xl font-extrabold tracking-tight">Postani Pokupi partner</h1>
        <p className="mt-3 text-center text-sm leading-6 text-muted-foreground">Ispuni podatke o svom restoranu. Sva su polja obavezna.</p>
        {submit.isSuccess ? (
          <section role="status" className="mt-8 space-y-4 rounded-3xl bg-secondary p-6 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="size-7" aria-hidden="true" /></div>
            <h2 className="text-xl font-bold">Prijava je poslana</h2>
            <p className="text-sm leading-6">Zaprimili smo podatke za {values.restaurantName.trim()}.</p>
            <Button asChild className="w-full rounded-full"><Link to="/">Povratak na početnu</Link></Button>
          </section>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
            {fields.map((field) => (
              <div key={field.name} className="space-y-2">
                <Label htmlFor={`partner-${field.name}`}>{field.label}</Label>
                <Input id={`partner-${field.name}`} name={field.name} required autoComplete={field.autoComplete} inputMode={field.inputMode} maxLength={field.maxLength}
                  value={values[field.name]} onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
                  disabled={submit.isPending} aria-invalid={Boolean(errors[field.name])} aria-describedby={errors[field.name] ? `partner-${field.name}-error` : undefined} className="auth-input h-12" />
                {errors[field.name] && <p id={`partner-${field.name}-error`} className="text-sm text-destructive">{errors[field.name]}</p>}
              </div>
            ))}
            <div className="hidden" aria-hidden="true"><label>Web stranica<input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} /></label></div>
            {submit.error && <p role="alert" className="text-sm text-destructive">{submit.error.message}</p>}
            <Button type="submit" disabled={!guest || submit.isPending} className="h-12 w-full rounded-full text-base font-bold">{submit.isPending ? "Šaljem prijavu…" : "Pošalji prijavu"}</Button>
          </form>
        )}
      </main>
      <AuthLegalBanner />
    </div>
  );
}
