import type { ReactNode } from "react";
import { useCustomerPreferences } from "@/components/customer-preferences";
import { MapPin, Plus } from "lucide-react";
import {
  Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";

export function CustomerAddressHeader({ address, open, onOpenChange, children }: {
  address: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  const { t } = useCustomerPreferences();
  return (
    <header aria-label={t("Adresa ponude")} className="mx-auto max-w-md px-5 pt-5 sm:pt-7">
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogTrigger asChild>
          <button type="button" className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-primary-foreground/30 bg-primary-foreground/15 px-4 text-left text-primary-foreground backdrop-blur-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground">
            <MapPin aria-hidden="true" className="size-5 shrink-0" />
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">{address || t("Unesi adresu")}</span>
            <Plus aria-hidden="true" className="size-5 shrink-0" />
          </button>
        </DialogTrigger>
        <DialogContent className="!fixed !inset-0 !left-0 !top-0 !flex !h-dvh !max-h-dvh !w-full !max-w-none !translate-x-0 !translate-y-0 !flex-col !gap-0 !rounded-none !border-0 !p-0 sm:!inset-auto sm:!left-1/2 sm:!top-1/2 sm:!h-[90dvh] sm:!max-w-2xl sm:!-translate-x-1/2 sm:!-translate-y-1/2 sm:!rounded-3xl [&>button]:z-10 [&>button]:rounded-full [&>button]:bg-card [&>button]:p-2">
          <DialogTitle className="sr-only">{t("Moje adrese")}</DialogTitle>
          <DialogDescription className="sr-only">{t("Odaberi adresu prema kojoj želiš vidjeti lokalnu ponudu.")}</DialogDescription>
          {children}
        </DialogContent>
      </Dialog>
    </header>
  );
}