import { useState, type FormEvent } from "react";
import { LockKeyhole } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { changeAccountPassword } from "@/lib/change-password.functions";
import { useCustomerPreferences } from "@/components/customer-preferences";
import { PasswordRequirements } from "@/components/password-requirements";
import { Button } from "@/components/ui/button";
import { validateNewPassword } from "@/lib/password-rules";

export function ChangePassword() {
  const { t } = useCustomerPreferences();
  const changePassword = useServerFn(changeAccountPassword);
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const valid = current.length > 0 && validateNewPassword(password, password) === null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid || pending) return;
    setPending(true);
    setError("");
    setSaved(false);
    try {
      const result = await changePassword({ data: { password, current_password: current } });
      if (result.error) {
        setError(t(result.error));
        return;
      }
      setCurrent("");
      setPassword("");
      setSaved(true);
    } catch {
      setError(t("Lozinku trenutno nije moguće spremiti. Pokušajte ponovno."));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="pt-5">
      <label htmlFor="current-password" className="block border-b border-border pb-2 text-base font-bold uppercase">{t("Trenutačna lozinka")}</label>
      <div className="mb-7 flex items-center gap-4 border-b border-border py-5">
        <LockKeyhole aria-hidden="true" className="size-7 shrink-0 text-muted-foreground" />
        <input id="current-password" type="password" autoComplete="current-password" required disabled={pending} value={current} onChange={(event) => { setCurrent(event.target.value); setSaved(false); setError(""); }} placeholder={t("Unesi trenutačnu lozinku")} className="min-h-10 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" />
      </div>
      <label htmlFor="new-password" className="block border-b border-border pb-2 text-base font-bold uppercase">{t("Nova lozinka")}</label>
      <div className="flex items-center gap-4 border-b border-border py-5">
        <LockKeyhole aria-hidden="true" className="size-7 shrink-0 text-muted-foreground" />
        <input id="new-password" type="password" autoComplete="new-password" required disabled={pending} aria-describedby="change-password-rules" value={password} onChange={(event) => { setPassword(event.target.value); setSaved(false); setError(""); }} placeholder={t("Najmanje 8 znakova")} className="min-h-10 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" />
      </div>
      <div className="mt-4"><PasswordRequirements password={password} id="change-password-rules" translate={t} /></div>
      {error && <p role="alert" className="mt-5 text-sm text-destructive">{error}</p>}
      {saved && <p role="status" className="mt-5 text-sm text-success">{t("Lozinka je promijenjena.")}</p>}
      <div className="mt-20 flex justify-end"><Button type="submit" disabled={!valid || pending} className="min-h-12 rounded-full px-7">{t(pending ? "Spremam…" : "Gotovo")}</Button></div>
    </form>
  );
}
