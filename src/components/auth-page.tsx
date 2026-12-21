import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSendingReset, setIsSendingReset] = useState(false);

  async function handlePasswordReset() {
    setNotice(null);
    const address = email.trim();
    if (!address) {
      setError("Upišite e-adresu pa ponovno odaberite „Zaboravljena lozinka”.");
      return;
    }

    setError(null);
    setIsSendingReset(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(address, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setIsSendingReset(false);

    if (resetError) {
      setError("Poruku trenutno nije moguće poslati. Pričekajte minutu pa pokušajte ponovno.");
      return;
    }
    setNotice(
      "Ako račun za tu e-adresu postoji, poslali smo poveznicu za postavljanje nove lozinke.",
    );
  }

  useEffect(() => {
    let isActive = true;

    async function checkExistingSession() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        if (isActive) setIsCheckingSession(false);
        return;
      }

      const { data: isAdmin } = await supabase.rpc("has_role", {
        _user_id: data.user.id,
        _role: "admin",
      });

      if (!isActive) return;
      if (isAdmin) {
        await navigate({ to: "/admin", replace: true });
        return;
      }
      setIsCheckingSession(false);
    }

    void checkExistingSession();
    return () => {
      isActive = false;
    };
  }, [navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setIsSubmitting(true);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setError("Prijava nije uspjela. Provjerite e-adresu i lozinku.");
      setIsSubmitting(false);
      return;
    }

    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      setError("Prijavu trenutno nije moguće provjeriti. Pokušajte ponovno.");
      setIsSubmitting(false);
      return;
    }

    const { data: isAdmin, error: roleError } = await supabase.rpc("has_role", {
      _user_id: userData.user.id,
      _role: "admin",
    });

    if (roleError || !isAdmin) {
      await supabase.auth.signOut();
      setError(
        roleError
          ? "Administratorski pristup trenutno nije moguće provjeriti. Pokušajte ponovno."
          : "Ovaj račun nema administratorski pristup.",
      );
      setIsSubmitting(false);
      return;
    }

    await navigate({ to: "/admin", replace: true });
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-20 max-w-6xl items-center px-4 sm:px-6">
        <BrandLogo />
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
        <section className="mx-auto w-full max-w-md">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Povratak na početnu
          </Link>
          <div className="mt-6 rounded-3xl border border-border/70 bg-card p-6 shadow-soft sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Administratorski pristup
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Prijava u Pokupi</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Unesite podatke potvrđenog administratorskog računa.
            </p>

            {isCheckingSession ? (
              <p className="mt-7 text-sm text-muted-foreground" role="status">
                Provjeravam postojeću prijavu…
              </p>
            ) : (
              <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="admin-email">E-adresa</Label>
                  <Input
                    id="admin-email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="h-12 rounded-2xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-password">Lozinka</Label>
                  <Input
                    id="admin-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="h-12 rounded-2xl"
                  />
                </div>
                {error ? (
                  <p
                    className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
                    role="alert"
                  >
                    {error}
                  </p>
                ) : null}
                <Button type="submit" disabled={isSubmitting} className="h-12 w-full rounded-2xl">
                  <LockKeyhole className="h-4 w-4" />
                  {isSubmitting ? "Prijavljivanje…" : "Prijavi se"}
                </Button>
                {notice ? (
                  <p
                    className="rounded-2xl bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground"
                    role="status"
                  >
                    {notice}
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={isSendingReset}
                  className="block w-full text-center text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-60"
                >
                  {isSendingReset ? "Šaljem poveznicu…" : "Zaboravljena lozinka?"}
                </button>
              </form>
            )}
          </div>
          <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground">
            Administratorski prostor dostupan je samo korisnicima s dodijeljenom administratorskom
            ulogom.
          </p>
        </section>
      </main>
    </div>
  );
}
