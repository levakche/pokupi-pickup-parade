import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Clock3, MapPin, ReceiptText } from "lucide-react";

import { CustomerBottomNav, CustomerHeader } from "@/components/customer-shell";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

const statuses = ["Primljeno", "Priprema se", "Spremno"];

export function CustomerOrders() {
  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <CustomerHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Tvoje narudžbe
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold">Sve pod kontrolom.</h1>
        <p className="mt-3 text-muted-foreground">Prati status i pokupi narudžbu s kodom.</p>

        <section aria-labelledby="active-order" className="mt-8">
          <h2 id="active-order" className="mb-4 text-lg font-bold">
            Aktivna narudžba
          </h2>
          <article className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-soft">
            <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-3 py-1 text-xs font-bold text-warning">
                  <Clock3 className="h-3.5 w-3.5" /> Priprema se
                </span>
                <h3 className="mt-3 text-xl font-bold">Pizzeria Mondo</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" /> Ilica 42, Zagreb
                </p>
              </div>
              <div className="rounded-2xl bg-secondary px-4 py-3 text-center">
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-secondary-foreground">
                  Kod za preuzimanje
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-secondary-foreground">
                  PK-2481
                </p>
              </div>
            </div>
            <div className="border-y border-border bg-muted/50 px-5 py-5 sm:px-6">
              <div className="grid grid-cols-3 gap-2">
                {statuses.map((status, index) => (
                  <div key={status} className="text-center">
                    <div
                      className={cn(
                        "mx-auto flex h-8 w-8 items-center justify-center rounded-full",
                        index <= 1
                          ? "bg-primary text-primary-foreground"
                          : "bg-card text-muted-foreground",
                      )}
                    >
                      {index < 1 ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <span className="text-xs">{index + 1}</span>
                      )}
                    </div>
                    <p
                      className={cn(
                        "mt-2 text-xs font-semibold",
                        index <= 1 ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {status}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-3 p-5 text-sm sm:p-6">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">1× Margherita</span>
                <span className="font-semibold">{formatPrice(9.5)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">1× Tiramisu</span>
                <span className="font-semibold">{formatPrice(4.8)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold">
                <span>Ukupno</span>
                <span>{formatPrice(14.3)}</span>
              </div>
              <p className="pt-2 text-sm text-muted-foreground">Preuzimanje: danas u 18:30</p>
            </div>
          </article>
        </section>

        <section aria-labelledby="past-orders" className="mt-9">
          <h2 id="past-orders" className="mb-4 text-lg font-bold">
            Prošle narudžbe
          </h2>
          <article className="flex items-center gap-4 rounded-3xl border border-border/70 bg-card p-4 shadow-soft">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
              <ReceiptText className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-bold">Zelena zdjelica</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                12. prosinca · 2 artikla · {formatPrice(19.8)}
              </p>
            </div>
            <Button
              asChild
              variant="ghost"
              size="icon"
              aria-label="Naruči ponovno iz Zelene zdjelice"
              className="rounded-full"
            >
              <Link to="/restoran/$restaurantId" params={{ restaurantId: "zelena-zdjelica" }}>
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          </article>
        </section>
        <Button asChild variant="outline" className="mt-8 w-full rounded-2xl">
          <Link to="/">Pronađi novi restoran</Link>
        </Button>
      </main>
      <CustomerBottomNav active="orders" />
    </div>
  );
}
