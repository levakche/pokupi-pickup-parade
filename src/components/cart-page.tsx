import { Link, useRouter } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { CartBar, cartActionClass } from "@/components/cart-bar";
import { useCustomerPreferences } from "@/components/customer-preferences";
import { useCart } from "@/hooks/use-cart";
import { MAX_LINE_QUANTITY, productCountLabel } from "@/lib/cart";
import { formatPrice } from "@/lib/demo-data";

export const roundButtonClass = "inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground transition-colors hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function useGoBack(fallback: () => void) {
  const router = useRouter();
  return () => (router.history.canGoBack() ? router.history.back() : fallback());
}

export function EmptyCart() {
  const { t } = useCustomerPreferences();
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center px-6 py-20 text-center">
      <ShoppingBag className="size-12 text-primary" aria-hidden="true" />
      <h2 className="mt-5 text-2xl font-bold">{t("Košarica je prazna")}</h2>
      <p className="mt-2 text-muted-foreground">{t("Dodaj jelo s jelovnika restorana i ovdje nastavi narudžbu.")}</p>
      <Link to="/" className={`${cartActionClass} mt-8`}>{t("Pregledaj ponudu")}</Link>
    </div>
  );
}

export function CartPage() {
  const { t, language } = useCustomerPreferences();
  const router = useRouter();
  const { cart, details, ready, change, clear, restore } = useCart();
  const goBack = useGoBack(() => void router.navigate({ to: "/", replace: true }));

  function clearAll() {
    const previous = cart;
    clear();
    toast(t("Košarica je ispražnjena."), { action: { label: t("Vrati"), onClick: () => restore(previous) } });
  }

  return (
    <div className="min-h-screen bg-background pb-32">
      <header className="mx-auto grid max-w-3xl grid-cols-[3rem_minmax(0,1fr)_3rem] items-center gap-3 px-5 pt-5">
        <button type="button" onClick={goBack} aria-label={t("Nazad")} className={roundButtonClass}>
          <ChevronLeft className="size-6" aria-hidden="true" />
        </button>
        <p className="truncate text-center text-lg font-semibold">{t("Košarica")}</p>
      </header>
      <main className="mx-auto max-w-3xl">
        {!ready ? (
          <p role="status" className="px-5 py-10 text-muted-foreground">{t("Učitavam košaricu…")}</p>
        ) : !details ? (
          <EmptyCart />
        ) : (
          <>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 border-b border-border px-5 pb-6 pt-6">
              <div className="min-w-0">
                <h1 className="font-display text-3xl font-bold">{t("Tvoja košarica")}</h1>
                <p className="mt-2 text-muted-foreground">
                  {details.count} {productCountLabel(details.count, language)}{" "}
                  <Link to="/restoran/$restaurantId" params={{ restaurantId: details.restaurant.id }} className="font-semibold text-foreground underline underline-offset-4">
                    {details.restaurant.name}
                  </Link>
                </p>
              </div>
              <button type="button" onClick={clearAll} aria-label={t("Isprazni košaricu")} className={roundButtonClass}>
                <Trash2 className="size-5" aria-hidden="true" />
              </button>
            </div>
            <ul className="px-5">
              {details.lines.map((line) => (
                <li key={line.key} className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-4 border-b border-border py-5">
                  <img src={line.item.image} alt="" loading="lazy" width={72} height={72} className="size-18 rounded-2xl object-cover" />
                  <div className="min-w-0">
                    <p className="line-clamp-2 font-medium">{line.item.name}</p>
                    {line.addons.length > 0 && <p className="mt-0.5 truncate text-sm text-muted-foreground">{line.addons.map((addon) => addon.name).join(", ")}</p>}
                    <p className="mt-1 font-bold tabular-nums">{formatPrice(line.totalCents / 100)}</p>
                  </div>
                  <div className="flex items-center rounded-full bg-secondary">
                    <button type="button" onClick={() => change(line.key, -1)} aria-label={`${t(line.quantity === 1 ? "Ukloni" : "Smanji količinu")}: ${line.item.name}`} className="inline-flex size-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-ring">
                      {line.quantity === 1 ? <Trash2 className="size-4" aria-hidden="true" /> : <Minus className="size-4" aria-hidden="true" />}
                    </button>
                    <span className="min-w-5 text-center text-sm font-bold tabular-nums">{line.quantity}</span>
                    <button type="button" disabled={line.quantity >= MAX_LINE_QUANTITY} onClick={() => change(line.key, 1)} aria-label={`${t("Povećaj količinu")}: ${line.item.name}`} className="inline-flex size-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40">
                      <Plus className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex justify-end px-5 pt-6">
              <Link to="/restoran/$restaurantId" params={{ restaurantId: details.restaurant.id }} className="inline-flex min-h-12 items-center rounded-full bg-secondary px-6 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                {t("Dodaj još jela")}
              </Link>
            </div>
          </>
        )}
      </main>
      {ready && details ? (
        <CartBar totalCents={details.subtotalCents} label={t("Ukupno u košarici")}>
          <Link to="/naplata" className={cartActionClass}>
            {t("Idi na naplatu")} <ChevronRight className="size-5" aria-hidden="true" />
          </Link>
        </CartBar>
      ) : null}
    </div>
  );
}
