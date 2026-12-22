import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, KeyRound } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { accountDestination } from "@/lib/account-destination";
import { PasswordRequirements } from "@/components/password-requirements";
import {
  MIN_PASSWORD_LENGTH,
  describePasswordError,
  validateNewPassword,
} from "@/lib/password-rules";

type LinkState = "checking" | "ready" | "invalid";

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [linkState, setLinkState] = useState<LinkState>("checking");
  const [password, setPassword] = useState("");
  const [repeated, setRepeated] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isActive = true;

    // The link from the e-mail signs the visitor in; getSession waits for that to finish.
    async function checkLink() {
      const { data } = await supabase.auth.getSession();
      if (isActive) setLinkState(data.session ? "ready" : "invalid");
    }

    void checkLink();
    return () => {
      isActive = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invalid = validateNewPassword(password, repeated);
    if (invalid) {
      setError(invalid);
      return;
    }

    setError(null);
    setIsSubmitting(true);

    const { data, error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError || !data.user) {
      setError(
        updateError
          ? describePasswordError(updateError)
          : "Lozinku trenutno nije moguće spremiti. Pokušajte ponovno.",
      );
      setIsSubmitting(false);
      return;
    }

    try {
      await navigate({ to: await accountDestination(data.user.id), replace: true });
    } catch {
      await navigate({ to: "/auth", replace: true });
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
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
              <KeyRound className="h-6 w-6" />
            </div>
            <h1 className="mt-6 font-display text-3xl font-bold sm:text-4xl">Nova lozinka</h1>

            {linkState === "checking" ? (
              <p className="mt-5 text-sm text-muted-foreground" role="status">
                Provjeravam poveznicu…
              </p>
            ) : linkState === "invalid" ? (
              <div className="mt-5 space-y-5">
                <p className="text-sm leading-relaxed text-muted-foreground" role="alert">
                  Poveznica više ne vrijedi ili je već iskorištena. Zatražite novu poveznicu.
                </p>
                <Button asChild className="h-12 w-full rounded-2xl">
                  <Link to="/forgot-password">Zatraži novu poveznicu</Link>
                </Button>
              </div>
            ) : (
              <form className="mt-5 space-y-5" onSubmit={handleSubmit} noValidate>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Odaberite lozinku od najmanje {MIN_PASSWORD_LENGTH} znakova koju ne koristite
                  drugdje.
                </p>
                <div className="space-y-2">
                  <Label htmlFor="new-password">Nova lozinka</Label>
                  <Input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    aria-describedby="reset-password-requirements"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="h-12 rounded-2xl"
                  />
                  <PasswordRequirements password={password} id="reset-password-requirements" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="repeat-password">Ponovite lozinku</Label>
                  <Input
                    id="repeat-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={repeated}
                    onChange={(event) => setRepeated(event.target.value)}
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
                  {isSubmitting ? "Spremanje…" : "Spremi lozinku"}
                </Button>
              </form>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
