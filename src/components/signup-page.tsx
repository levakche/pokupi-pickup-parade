import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { validateNewPassword } from "@/lib/password-rules";
import { PasswordRequirements } from "@/components/password-requirements";

export function SignupPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeated, setRepeated] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    const invalid = validateNewPassword(password, repeated);
    if (!name.trim()) {
      setError("Unesi svoje ime.");
      return;
    }
    if (invalid) {
      setError(invalid);
      return;
    }
    setError("");
    setPending(true);
    try {
      const { data, error: signupError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
          data: { display_name: name.trim() },
        },
      });
      if (signupError) {
        setError(
          signupError.code === "weak_password" ||
            /weak|easy to guess|pwned/i.test(signupError.message ?? "")
            ? "Ova lozinka ispunjava uvjete, ali je na popisu poznatih, procurjelih lozinki pa nije sigurna. Odaberi drugu, manje uobičajenu lozinku."
            : signupError.code === "over_email_send_rate_limit"
              ? "Trenutno je poslano previše poruka. Pokušaj ponovno kasnije."
              : "Račun nije moguće kreirati. Ako već imaš račun, prijavi se ili obnovi lozinku.",
        );
        return;
      }
      setPassword("");
      setRepeated("");
      if (data.session) {
        await navigate({ to: "/", replace: true });
        return;
      }
      setSent(true);
    } catch {
      setError("Registracija trenutno nije dostupna. Pokušaj ponovno.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="pokupi-auth min-h-svh bg-background text-foreground">
      <header className="mx-auto flex h-16 max-w-5xl items-center px-6">
        <Link
          to="/auth"
          aria-label="Povratak na prijavu"
          className="flex size-11 items-center justify-center rounded-full"
        >
          <ArrowLeft className="size-5" />
        </Link>
      </header>
      <main className="mx-auto max-w-[430px] px-6 pb-10">
        <div className="flex justify-center py-8">
          <BrandLogo className="auth-wordmark" />
        </div>
        <h1 className="text-center text-2xl font-extrabold">Kreiraj račun</h1>
        <p className="mt-3 text-center text-sm text-muted-foreground">
          Tvoj korisnički račun za omiljene obroke.
        </p>
        {sent ? (
          <section role="status" className="mt-8 space-y-5 rounded-2xl bg-secondary p-6">
            <h2 className="text-lg font-bold">Provjeri e-poštu</h2>
            <p className="text-sm leading-relaxed">
              Ako je registracija dostupna za ovu e-adresu, poslana je poveznica za potvrdu. Potvrdi
              e-adresu prije prijave i provjeri mapu neželjene pošte.
            </p>
            <Button asChild className="w-full">
              <Link to="/auth">Povratak na prijavu</Link>
            </Button>
          </section>
        ) : (
          <form onSubmit={submit} className="mt-7 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="signup-name">Ime</Label>
              <Input
                id="signup-name"
                autoComplete="name"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={pending}
                className="auth-input h-12"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-email">E-adresa</Label>
              <Input
                id="signup-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={pending}
                className="auth-input h-12"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-password">Lozinka</Label>
              <Input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                aria-describedby="signup-password-requirements"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={pending}
                className="auth-input h-12"
              />
              <PasswordRequirements password={password} id="signup-password-requirements" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-repeat">Potvrdi lozinku</Label>
              <Input
                id="signup-repeat"
                type="password"
                autoComplete="new-password"
                required
                value={repeated}
                onChange={(e) => setRepeated(e.target.value)}
                disabled={pending}
                className="auth-input h-12"
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" disabled={pending} className="h-12 w-full">
              {pending ? "Kreiranje računa…" : "Kreiraj račun"}
            </Button>
            <p className="text-center text-sm">
              Već imaš račun?{" "}
              <Link to="/auth" className="font-bold text-primary">
                Prijavi se
              </Link>
            </p>
          </form>
        )}
      </main>
    </div>
  );
}
