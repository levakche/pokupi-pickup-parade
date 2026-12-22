import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Eye, EyeOff, ChevronDown, Mail, UserRound } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { AuthLegalBanner } from "@/components/auth-legal-banner";
import { accountDestination } from "@/lib/account-destination";

export function AuthPage() {
  const navigate = useNavigate();
  const [moreOptions, setMoreOptions] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [socialProvider, setSocialProvider] = useState<"google" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
    let isActive = true;

    async function checkExistingSession() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        if (isActive) setIsCheckingSession(false);
        return;
      }

      try {
        const to = await accountDestination(data.user.id);
        if (isActive) await navigate({ to, replace: true });
      } catch (error) {
        if (isActive) {
          setError(error instanceof Error ? error.message : "Prijavu nije moguće provjeriti.");
          setIsCheckingSession(false);
        }
      }
    }

    void checkExistingSession();
    return () => {
      isActive = false;
    };
  }, [navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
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

    try {
      await navigate({ to: await accountDestination(userData.user.id), replace: true });
    } catch (error) {
      setError(error instanceof Error ? error.message : "Prijavu nije moguće provjeriti.");
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setError(null);
    setSocialProvider("google");
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: `${window.location.origin}/auth`,
      });
      if (result.error) {
        setError("Prijava Googleom nije uspjela. Pokušajte ponovno.");
        return;
      }
      if (result.redirected) return;

      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        setError("Prijavu trenutno nije moguće provjeriti. Pokušajte ponovno.");
        return;
      }
      await navigate({ to: await accountDestination(data.user.id), replace: true });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Prijava Googleom nije uspjela. Pokušajte ponovno.",
      );
    } finally {
      setSocialProvider(null);
    }
  }

  return (
    <div className="pokupi-auth flex min-h-svh flex-col bg-background text-foreground">
      <header className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6 sm:h-20 sm:px-8">
        <Link
          to="/"
          aria-label="Povratak na početnu"
          className="flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <span
          className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold"
          aria-label="Jezik: hrvatski"
        >
          HR
        </span>
      </header>
      <main className="mx-auto w-full max-w-[430px] px-6 pb-8 sm:pb-14">
        <div className="flex justify-center pb-7 pt-6 sm:pb-9 sm:pt-10">
          <BrandLogo className="auth-wordmark" />
        </div>
        <section aria-labelledby="login-title">
          <h1 id="login-title" className="text-center text-3xl font-extrabold tracking-tight">
            Dobro došli!
          </h1>
          <p className="mt-3 mb-7 text-center text-sm text-muted-foreground">
            Prijavite se i pronađite svoj sljedeći obrok.
          </p>
          {isCheckingSession ? (
            <p className="py-8 text-center text-sm text-muted-foreground" role="status">
              Provjeravam postojeću prijavu…
            </p>
          ) : (
            <>
              <div className="my-5 flex items-center gap-4" aria-hidden="true">
                <span className="h-px flex-1 bg-border/50" />
                <span className="text-sm text-muted-foreground">ili nastavite putem</span>
                <span className="h-px flex-1 bg-border/50" />
              </div>
              <div className="space-y-3">
                <Button
                  type="button"
                  onClick={() => void handleGoogleSignIn()}
                  disabled={isSubmitting || socialProvider !== null}
                  className="auth-google relative h-12 w-full rounded-full border px-3 text-sm font-medium shadow-none"
                >
                  <svg
                    aria-hidden="true"
                    className="absolute left-3 size-[18px]!"
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                  {socialProvider ? "Prijavljivanje…" : "Nastavi s Googleom"}
                </Button>
                <Button
                  type="button"
                  disabled
                  aria-describedby="apple-setup"
                  className="auth-apple h-12 w-full rounded-full text-base shadow-none disabled:opacity-100"
                >
                  Nastavi s Appleom
                </Button>
              </div>
              <p
                id="apple-setup"
                className="mt-3 text-center text-xs leading-relaxed text-muted-foreground"
              >
                Apple prijava još nije dostupna.
              </p>
              {error ? (
                <p
                  className="mb-4 rounded-lg bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
                  role="alert"
                >
                  {error}
                </p>
              ) : null}
              <button
                type="button"
                aria-expanded={moreOptions}
                aria-controls="additional-login-options"
                onClick={() => {
                  setMoreOptions(!moreOptions);
                  if (moreOptions) setEmailOpen(false);
                }}
                className="mx-auto mt-6 flex min-h-11 items-center justify-center gap-2 text-sm font-bold text-primary focus-visible:outline-2 focus-visible:outline-ring"
              >
                {moreOptions ? "Manje opcija" : "Više opcija"}
                <ChevronDown
                  aria-hidden="true"
                  className={moreOptions ? "size-5 rotate-180" : "size-5"}
                />
              </button>
              <div id="additional-login-options" hidden={!moreOptions} className="mt-3 space-y-3">
                <Button
                  type="button"
                  variant="outline"
                  aria-expanded={emailOpen}
                  aria-controls="email-login"
                  onClick={() => setEmailOpen(!emailOpen)}
                  className="h-12 w-full rounded-full bg-card text-sm font-semibold"
                >
                  <Mail className="size-5" />
                  Nastavi e-adresom
                </Button>
                <form id="email-login" hidden={!emailOpen} onSubmit={handleSubmit}>
                  <div className="space-y-2">
                    <Label htmlFor="admin-email" className="text-sm font-semibold">
                      E-adresa
                    </Label>
                    <Input
                      id="admin-email"
                      type="email"
                      autoComplete="username"
                      placeholder="Unesi svoju e-adresu"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="auth-input h-12 rounded-lg px-4 text-base shadow-none"
                    />
                  </div>
                  <div className="mt-5 space-y-2">
                    <Label htmlFor="admin-password" className="text-sm font-semibold">
                      Lozinka
                    </Label>
                    <div className="relative">
                      <Input
                        id="admin-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="Unesi svoju lozinku"
                        required
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className="auth-input h-12 rounded-lg pl-4 pr-12 text-base shadow-none"
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? "Sakrij lozinku" : "Prikaži lozinku"}
                        aria-pressed={showPassword}
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                      </button>
                    </div>
                  </div>
                  <Link
                    to="/forgot-password"
                    className="my-6 block text-center text-base font-bold text-primary underline-offset-4 hover:underline"
                  >
                    Zaboravljena lozinka?
                  </Link>
                  <Button
                    type="submit"
                    disabled={isSubmitting || socialProvider !== null}
                    className="h-12 w-full rounded-full text-base font-medium shadow-none"
                  >
                    {isSubmitting ? "Prijavljivanje…" : "Prijavi se"}
                  </Button>
                </form>
                <Button
                  asChild
                  variant="outline"
                  className="h-12 w-full rounded-full bg-card text-sm font-semibold"
                >
                  <Link to="/registracija">Kreiraj račun</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-12 w-full rounded-full bg-card text-sm font-semibold"
                >
                  <Link to="/">
                    <UserRound className="size-5" />
                    Nastavi kao gost
                  </Link>
                </Button>
              </div>
            </>
          )}
        </section>
      </main>
      <AuthLegalBanner />
    </div>
  );
}
