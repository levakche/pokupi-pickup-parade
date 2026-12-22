import { useCustomerPreferences } from "@/components/customer-preferences";
import { getRouteApi, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Clock3, CreditCard, MapPin, ReceiptText } from "lucide-react";
import { CustomerBottomNav } from "@/components/customer-shell";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatPrice } from "@/lib/demo-data";
import { demoPastOrders, fulfillmentDescription, orderAmounts } from "@/lib/order-history";
import type { PastOrder } from "@/lib/order-history";
import { cn } from "@/lib/utils";

const statuses = ["Primljeno", "Priprema se", "Spremno"];

function OrderDetails({ order }: { order: PastOrder }) {
  const { t } = useCustomerPreferences();
  const amounts = orderAmounts(order);
  return <>
    <Link to="/narudzbe" search={{ tab: "history" }} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="size-5" />{t("Natrag na povijest")}</Link>
    <h1 className="mt-5 text-3xl font-extrabold tracking-tight">{order.restaurant}</h1>
    <p className="mt-2 text-sm text-muted-foreground">{t("Narudžba")} {order.id}</p>
    <div className="mt-3 flex flex-wrap items-center gap-3 text-sm"><span className="rounded-lg bg-secondary px-3 py-1 font-semibold text-primary">{t(order.fulfillment.type === "delivery" ? "Dostavljeno" : "Preuzeto")}</span><span className="text-muted-foreground">{t(order.date)}</span></div>
    <section aria-labelledby="order-items" className="mt-8">
      <h2 id="order-items" className="text-xl font-bold">{t("Tvoja narudžba")}</h2>
      <div className="mt-4 divide-y divide-border">{order.items.map((item) => <div key={item.name} className="flex justify-between gap-4 py-4"><span className="min-w-0"><span className="mr-3 font-semibold">{item.quantity}×</span>{t(item.name)}</span><span className="shrink-0 font-semibold">{formatPrice(item.quantity * item.priceCents / 100)}</span></div>)}</div>
      <dl className="mt-3 border-t border-border pt-3 text-sm">
        <div className="flex justify-between gap-4 py-3"><dt>{t("Stavke")}</dt><dd>{formatPrice(amounts.itemsCents / 100)}</dd></div>
        {order.fees.map((fee) => <div key={fee.label} className="flex justify-between gap-4 py-3"><dt>{t(fee.label)}</dt><dd className="shrink-0">{formatPrice(fee.cents / 100)}</dd></div>)}
        <div className="mt-3 flex justify-between gap-4 border-t border-border py-5 text-xl font-bold"><dt>{t("Ukupno plaćeno")}</dt><dd>{formatPrice(amounts.totalCents / 100)}</dd></div>
      </dl>
      <p className="flex items-center gap-3 rounded-2xl bg-secondary p-4 text-sm"><CreditCard className="size-5 shrink-0 text-primary" />{t(order.payment)}</p>
    </section>
    <section aria-labelledby="fulfillment" className="mt-8 border-t border-border pt-6">
      <h2 id="fulfillment" className="text-xl font-bold">{t(order.fulfillment.type === "delivery" ? "Detalji dostave" : "Prikup u restoranu")}</h2>
      {order.fulfillment.type === "delivery" && <dl className="mt-5 space-y-5 border-l-2 border-dashed border-border pl-5"><div><dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("Od · restoran")}</dt><dd className="mt-1 font-semibold">{order.fulfillment.from}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("Do · adresa dostave")}</dt><dd className="mt-1 font-semibold">{order.fulfillment.to}</dd></div></dl>}
    </section>
    <Button asChild variant="outline" className="mt-8 min-h-12 w-full rounded-full"><Link to="/restoran/$restaurantId" params={{ restaurantId: order.restaurantId }}>{t("Otvori jelovnik restorana")}<ArrowRight /></Link></Button>
  </>;
}

export function CustomerOrders() {
  const { t } = useCustomerPreferences();
  const api = getRouteApi("/narudzbe");
  const { tab, order } = api.useSearch();
  const navigate = api.useNavigate();
  const selectedOrder = tab === "history" ? demoPastOrders.find((item) => item.id === order) : undefined;
  return (
    <div className="min-h-screen bg-background pb-28 text-foreground">
      <main className="mx-auto max-w-3xl px-5 py-7 sm:px-6 sm:py-10">
        <p className="mb-5 text-xs text-muted-foreground">{t("Probni prikaz · primjeri narudžbi, plaćanja i adresa")}</p>
        {selectedOrder ? <OrderDetails order={selectedOrder} /> : <>
        <h1 className="text-4xl font-extrabold tracking-tight">{t("Narudžbe")}</h1>
        <Tabs value={tab === "history" ? "history" : "progress"} onValueChange={(value) => { void navigate({ search: { tab: value }, replace: false }); }} className="mt-7">
          <TabsList className="grid h-auto w-full grid-cols-2 rounded-none border-b border-border bg-transparent p-0">
            <TabsTrigger value="progress" className="min-h-12 rounded-none border-b-2 border-transparent text-base data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none">{t("U tijeku")}</TabsTrigger>
            <TabsTrigger value="history" className="min-h-12 rounded-none border-b-2 border-transparent text-base data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none">{t("Povijest")}</TabsTrigger>
          </TabsList>
          <TabsContent value="progress">
        <section aria-labelledby="active-order" className="mt-8">
          <h2 id="active-order" className="mb-4 text-lg font-bold">
            {t("Aktivna narudžba")}
          </h2>
          <article className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-soft">
            <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-3 py-1 text-xs font-bold text-warning">
                  <Clock3 className="h-3.5 w-3.5" /> {t("Priprema se")}
                </span>
                <h3 className="mt-3 text-xl font-bold">Pizzeria Mondo</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" /> Ilica 42, Zagreb
                </p>
              </div>
              <div className="rounded-2xl bg-secondary px-4 py-3 text-center">
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-secondary-foreground">
                  {t("Kod za preuzimanje")}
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
                      {t(status)}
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
                <span>{t("Ukupno")}</span>
                <span>{formatPrice(14.3)}</span>
              </div>
              <p className="pt-2 text-sm text-muted-foreground">{t("Preuzimanje: danas u 18:30")}</p>
            </div>
          </article>
        </section>

          </TabsContent>
          <TabsContent value="history" className="mt-6">
            <h2 className="sr-only">{t("Prošle narudžbe")}</h2>
            <div className="divide-y divide-border">{demoPastOrders.map((item) => <Link key={item.id} to="/narudzbe" search={{ tab: "history", order: item.id }} aria-label={`${t("Detalji narudžbe")} ${item.id}: ${item.restaurant}`} className="group flex gap-4 py-6 focus-visible:outline-2 focus-visible:outline-ring">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary"><ReceiptText className="size-6" /></span>
              <div className="min-w-0 flex-1"><span className="text-xs font-semibold text-primary">{t(item.fulfillment.type === "delivery" ? "Dostavljeno" : "Preuzeto")}</span><h3 className="mt-1 text-lg font-bold">{item.restaurant}</h3><p className="mt-1 text-sm text-muted-foreground">{item.items.map((dish) => `${dish.quantity}× ${t(dish.name)}`).join(" · ")}</p><p className="mt-2 text-xs text-muted-foreground">{t(item.date)}</p><p className="mt-2 text-xs text-muted-foreground">{t(fulfillmentDescription(item))}</p><span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">{t("Prikaži detalje")}<ArrowRight className="size-4" /></span></div>
              <span className="shrink-0 pt-1 text-sm font-bold">{formatPrice(orderAmounts(item).totalCents / 100)}</span>
            </Link>)}</div>
          </TabsContent>
        </Tabs>
        <Button asChild variant="outline" className="mt-8 min-h-12 w-full rounded-full"><Link to="/">{t("Pronađi novi restoran")}</Link></Button>
        </>}
      </main>
      <CustomerBottomNav active="orders" />
    </div>
  );
}
