import type { ReactNode } from "react";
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
  return (
    <header aria-label="Adresa ponude" className="mx-auto max-w-md px-5 pt-5 sm:pt-7">
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogTrigger asChild>
          <button type="button" className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-primary-foreground/30 bg-primary-foreground/15 px-4 text-left text-primary-foreground backdrop-blur-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground">
            <MapPin aria-hidden="true" className="size-5 shrink-0" />
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">{address || "Unesi adresu"}</span>
            <Plus aria-hidden="true" className="size-5 shrink-0" />
          </button>
        </DialogTrigger>
        <DialogContent className="max-w-[calc(100%-2rem)] rounded-2xl sm:max-w-lg">
          <DialogTitle>Unesi adresu</DialogTitle>
          <DialogDescription>Odaberi adresu prema kojoj želiš vidjeti lokalnu ponudu.</DialogDescription>
          {children}
        </DialogContent>
      </Dialog>
    </header>
  );
}