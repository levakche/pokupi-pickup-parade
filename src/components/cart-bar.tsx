import type { ReactNode } from "react";
import { formatPrice } from "@/lib/demo-data";

// Sticky order bar: running total on the left, the next step on the right.
export function CartBar({ totalCents, label, children }: { totalCents: number; label: string; children: ReactNode }) {
  return (
    <div role="region" aria-label={label} className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4">
        <p className="truncate text-lg font-bold tabular-nums" aria-live="polite">{formatPrice(totalCents / 100)}</p>
        {children}
      </div>
    </div>
  );
}

export const cartActionClass = "inline-flex min-h-13 items-center justify-center gap-3 rounded-full bg-primary px-6 text-base font-bold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";
