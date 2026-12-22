import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetError) {
        setError("Poruku trenutno nije moguće poslati. Pričekajte minutu pa pokušajte ponovno.");
        return;
      }
      setIsSent(true);
    } catch {
      setError("Poruku trenutno nije moguće poslati. Provjerite vezu i pokušajte ponovno.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-20 max-w-6xl items-center px-4 sm:px-6">
        <BrandLogo uploadedMark />
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
        <section className="mx-auto w-full max-w-md">
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Povratak na prijavu
          </Link>
          <div className="mt-6 rounded-3xl border border-border/70 bg-card p-6 shadow-soft sm:p-8">
            <h1 className="font-display text-3xl font-bold sm:text-4xl">Zaboravljena lozinka</h1>
            {isSent ? (
              <div className="mt-5 space-y-5">
                <p role="status" className="text-sm leading-relaxed text-muted-foreground">
                  Ako račun za tu e-adresu postoji, poslali smo poveznicu za postavljanje nove
                  lozinke. Provjerite pristiglu i neželjenu poštu.
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Poveznica iz poruke otvara stranicu na kojoj unosite novu lozinku i ponavljate je
                  za potvrdu.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 w-full rounded-2xl"
                  onClick={() => setIsSent(false)}
                >
                  Unesi drugu e-adresu
                </Button>
              </div>
            ) : (
              <form className="mt-5 space-y-5" onSubmit={handleSubmit}>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Upišite e-adresu svojeg računa. Poslat ćemo vam poveznicu za postavljanje nove
                  lozinke.
                </p>
                <div className="space-y-2">
                  <Label htmlFor="reset-email">E-adresa</Label>
                  <Input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    disabled={isSubmitting}
                    className="h-12 rounded-2xl"
                  />
                </div>
                {error ? (
                  <p
                    role="alert"
                    className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
                  >
                    {error}
                  </p>
                ) : null}
                <Button type="submit" disabled={isSubmitting} className="h-12 w-full rounded-2xl">
                  {isSubmitting ? "Šaljem poveznicu…" : "Pošalji poveznicu"}
                </Button>
              </form>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
