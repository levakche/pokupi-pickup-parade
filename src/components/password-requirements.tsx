import { Check, X } from "lucide-react";
import { passwordRequirements } from "@/lib/password-rules";

export function PasswordRequirements({ password, id }: { password: string; id: string }) {
  return (
    <ul
      id={id}
      aria-label="Uvjeti lozinke"
      className="space-y-1.5 pt-1 text-xs"
      aria-live="polite"
      aria-atomic="true"
    >
      {passwordRequirements(password).map((rule) => (
        <li
          key={rule.id}
          className={`flex items-center gap-2 ${rule.met ? "text-success" : "text-muted-foreground"}`}
        >
          {rule.met ? (
            <Check className="size-4 shrink-0" aria-hidden="true" />
          ) : (
            <X className="size-4 shrink-0" aria-hidden="true" />
          )}
          <span className="sr-only">{rule.met ? "Ispunjeno: " : "Nije ispunjeno: "}</span>
          <span>{rule.label}</span>
        </li>
      ))}
    </ul>
  );
}
