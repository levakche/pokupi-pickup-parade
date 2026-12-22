import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download, FileSpreadsheet, Plus, Snowflake, Wallet } from "lucide-react";
import { toast } from "sonner";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { createRestaurant, savePayout, setPayoutPaid, setRestaurantFrozen } from "@/lib/admin-restaurants.functions";
import { DISCOUNT_THRESHOLD } from "@/lib/commission";
import { formatPrice } from "@/lib/demo-data";
import { downloadBlob } from "@/lib/download";
import { exportPeriods, payoutFileName, payoutSheetRows } from "@/lib/payout-export";
import { currentPeriodStart, isPeriodClosed, parseEuros, payoutSummary, periodEnd, periodLabel } from "@/lib/payouts";

export type AdminTab = "pregled" | "restorani" | "isplate" | "prijave";
export type AdminSearch = { tab: AdminTab; restoran?: string; razdoblje?: string };
type Restaurant = { id: string; name: string; cuisine: string; address: string; is_frozen: boolean; contact_email: string | null };
type PayoutRow = { restaurant: Restaurant; period: string; orders: number; grossCents: number; paidAt: string | null };

const ALL = "sve";
const money = (cents: number) => formatPrice(cents / 100);
const percent = (rate: number) => `${Math.round(rate * 100)} %`;

// Restaurants and their payouts; the database returns them only to an admin.
function useAdminData() {
  const restaurants = useQuery({ queryKey: ["admin", "restaurants"], queryFn: async (): Promise<Restaurant[]> => {
    const { data, error } = await supabase.rpc("admin_restaurants");
    if (error) throw new Error("Restorane trenutno nije moguće učitati.");
    return data;
  } });
  const payouts = useQuery({ queryKey: ["admin", "payouts"], queryFn: async () => {
    const { data, error } = await supabase.from("restaurant_payouts").select("restaurant_id, period_start, orders, gross_cents, paid_at").order("period_start", { ascending: false }).order("id").limit(1000);
    if (error) throw new Error("Isplate trenutno nije moguće učitati.");
    return data;
  } });
  const [current] = useState(() => currentPeriodStart(new Date()));
  const error = restaurants.error ?? payouts.error;
  if (error || !restaurants.data || !payouts.data) return { ready: false as const, error };
  const stored = payouts.data;
  // The running period lists every restaurant, also before its first order; earlier periods list what was recorded.
  const find = (restaurantId: string, period: string) => stored.find((item) => item.restaurant_id === restaurantId && item.period_start === period);
  const payoutFor = (restaurant: Restaurant, period: string): PayoutRow => {
    const row = find(restaurant.id, period);
    return { restaurant, period, orders: row?.orders ?? 0, grossCents: row?.gross_cents ?? 0, paidAt: row?.paid_at ?? null };
  };
  const rowsFor = (period: string): PayoutRow[] => restaurants.data.flatMap((restaurant) => (find(restaurant.id, period) || period === current ? [payoutFor(restaurant, period)] : []));
  const recordedFor = (restaurantId: string) => stored.filter((item) => item.restaurant_id === restaurantId).map((item) => item.period_start);
  const periods = [...new Set([current, ...stored.map((item) => item.period_start)])].sort().reverse();
  return { ready: true as const, restaurants: restaurants.data, current, periods, rowsFor, payoutFor, recordedFor };
}

function summarize(rows: PayoutRow[]) {
  const now = new Date();
  return rows.reduce((sum, row) => {
    const summary = payoutSummary(row.grossCents, row.orders, isPeriodClosed(row.period, now));
    return { orders: sum.orders + row.orders, gross: sum.gross + row.grossCents, commission: sum.commission + summary.commissionCents, payout: sum.payout + summary.payoutCents };
  }, { orders: 0, gross: 0, commission: 0, payout: 0 });
}

// The lower rate is earned but not applied yet: it takes effect once the period closes.
const pendingDiscount = (row: PayoutRow, now: Date) => row.orders >= DISCOUNT_THRESHOLD && !isPeriodClosed(row.period, now);

function useSettle() {
  const queryClient = useQueryClient();
  return async (result: { ok: true } | { error: string }, message: string) => {
    if ("error" in result) { toast.error(result.error); return false; }
    toast.success(message);
    await Promise.all([queryClient.invalidateQueries({ queryKey: ["admin"] }), queryClient.invalidateQueries({ queryKey: ["frozen-restaurants"] })]);
    return true;
  };
}
const saveFailed = () => toast.error("Spremanje nije uspjelo. Pokušajte ponovno.");

async function downloadPayoutSheet(row: PayoutRow) {
  try {
    const { data, error } = await supabase.rpc("admin_period_orders", { p_restaurant_id: row.restaurant.id, p_period_start: row.period, p_period_end: periodEnd(row.period) });
    if (error) throw new Error("orders unavailable");
    if (data.length === 0) { toast.info("U tom razdoblju restoran nema naplaćenih narudžbi."); return; }
    const { rate } = payoutSummary(row.grossCents, row.orders, isPeriodClosed(row.period, new Date()));
    const rows = payoutSheetRows(data.map((order) => ({ code: order.code, subtotalCents: order.subtotal_cents })), rate);
    const { default: writeXlsxFile } = await import("write-excel-file/browser");
    const bold = (index: number) => (index === 0 || index === rows.length - 1 ? { fontWeight: "bold" as const } : {});
    const blob = await writeXlsxFile(rows.map(([label, value], index) => [{ value: label, ...bold(index) }, typeof value === "number" ? { value, type: Number, format: "0.00", ...bold(index) } : { value, align: "right" as const, ...bold(index) }]), { columns: [{ width: 22 }, { width: 24 }], sheet: "Narudžbe" }).toBlob();
    downloadBlob(blob, payoutFileName(row.restaurant.id, row.period));
    toast.success("Excel tablica je preuzeta");
  } catch {
    toast.error("Excel tablicu nije moguće izraditi. Pokušajte ponovno.");
  }
}

function LoadState({ error }: { error: Error | null }) {
  return error ? <p role="alert" className="mt-4 text-sm text-destructive">{error.message}</p> : <p role="status" className="mt-4 text-sm text-muted-foreground">Učitavam podatke…</p>;
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-soft">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold">{value}</p>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

function StatusBadge({ tone, children }: { tone: "good" | "wait" | "off"; children: string }) {
  const tones = { good: "bg-success/10 text-success", wait: "bg-warning/15 text-warning", off: "bg-muted text-muted-foreground" };
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>;
}

export function AdminOverview() {
  const data = useAdminData();
  if (!data.ready) return <><h1 className="font-display text-4xl font-bold">Pregled sustava</h1><LoadState error={data.error} /></>;
  const rows = data.rowsFor(data.current);
  const totals = summarize(rows);
  const frozen = data.restaurants.filter((item) => item.is_frozen).length;
  function download() {
    const csv = ["Restoran;Narudžbe;Promet;Privremena provizija;Iznos za isplatu;Status", ...rows.map((row) => {
      const summary = payoutSummary(row.grossCents, row.orders, false);
      return `${row.restaurant.name};${row.orders};${(row.grossCents / 100).toFixed(2)};${(summary.commissionCents / 100).toFixed(2)};${(summary.payoutCents / 100).toFixed(2)};${row.paidAt ? "Isplaćeno" : "Na čekanju"}`;
    })].join("\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "pokupi-admin-pregled.csv");
    toast.success("Pregled je preuzet");
  }
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{periodLabel(data.current)}</p>
          <h1 className="mt-2 font-display text-4xl font-bold">Pregled sustava</h1>
          <p className="mt-2 text-muted-foreground">Restorani, narudžbe, provizije i isplate tekućeg razdoblja.</p>
        </div>
        <Button onClick={download} variant="outline" className="rounded-2xl"><Download className="h-4 w-4" /> Preuzmi pregled</Button>
      </div>
      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Restorana" value={String(data.restaurants.length)} {...(frozen ? { note: `Zamrznuto: ${frozen}` } : {})} />
        <Stat label="Narudžbe u razdoblju" value={String(totals.orders)} />
        <Stat label="Ukupan promet" value={money(totals.gross)} />
        <Stat label="Privremena provizija" value={money(totals.commission)} />
      </div>
    </>
  );
}

export function AdminRestaurants({ onNavigate }: { onNavigate: (search: AdminSearch) => void }) {
  const data = useAdminData();
  const settle = useSettle();
  const [creating, setCreating] = useState(false);
  const [freezing, setFreezing] = useState<Restaurant | null>(null);
  const [exporting, setExporting] = useState<Restaurant | null>(null);
  const create = useServerFn(createRestaurant);
  const freeze = useServerFn(setRestaurantFrozen);
  const createMutation = useMutation({ mutationFn: (input: { name: string; cuisine: string; email: string; street: string; city: string }) => create({ data: input }), onError: saveFailed, onSuccess: async (result) => { if (await settle(result, "Restoran je dodan, poveznica za lozinku je poslana")) setCreating(false); } });
  const freezeMutation = useMutation({ mutationFn: (input: { id: string; frozen: boolean }) => freeze({ data: input }), onError: saveFailed, onSuccess: async (result, input) => { await settle(result, input.frozen ? "Restoran je zamrznut" : "Restoran je ponovno aktivan"); setFreezing(null); } });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    if (value("street").includes(",") || value("city").includes(",")) { toast.error("Ulicu i grad upišite bez zareza."); return; }
    createMutation.mutate({ name: value("name"), cuisine: value("cuisine"), email: value("email"), street: value("street"), city: value("city") });
  }

  return (
    <section aria-labelledby="admin-restaurants">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="admin-restaurants" className="font-display text-3xl font-bold sm:text-4xl">Restorani</h1>
          <p className="mt-2 text-muted-foreground">Klik na naziv restorana otvara Excel tablice po razdoblju. Zamrznuti restoran nestaje iz ponude i ne može primati narudžbe.</p>
        </div>
        <Button onClick={() => setCreating(true)} className="rounded-2xl"><Plus className="h-4 w-4" /> Novi restoran</Button>
      </div>
      {!data.ready ? <LoadState error={data.error} /> : data.restaurants.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">Još nema restorana.</p> : (
        <div className="mt-6 overflow-hidden rounded-3xl border border-border/70 bg-card shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
                <tr><th className="px-5 py-4 font-semibold">Restoran</th><th className="px-5 py-4 font-semibold">Adresa</th><th className="px-5 py-4 font-semibold">Status</th><th className="px-5 py-4 font-semibold">Akcije</th></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.restaurants.map((restaurant) => (
                  <tr key={restaurant.id}>
                    <td className="px-5 py-4"><button type="button" onClick={() => setExporting(restaurant)} className="flex min-h-11 items-center gap-2 rounded-xl text-left font-bold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"><FileSpreadsheet className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{restaurant.name}</button>{restaurant.cuisine && <p className="text-xs text-muted-foreground">{restaurant.cuisine}</p>}</td>
                    <td className="px-5 py-4 text-muted-foreground">{restaurant.address}{restaurant.contact_email && <span className="block break-all text-xs">{restaurant.contact_email}</span>}</td>
                    <td className="px-5 py-4"><StatusBadge tone={restaurant.is_frozen ? "off" : "good"}>{restaurant.is_frozen ? "Zamrznut" : "Aktivan"}</StatusBadge></td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="rounded-xl" onClick={() => onNavigate({ tab: "isplate", restoran: restaurant.id, razdoblje: ALL })}><Wallet className="h-4 w-4" /> Isplate</Button>
                        {restaurant.is_frozen
                          ? <Button variant="outline" size="sm" className="rounded-xl" disabled={freezeMutation.isPending} onClick={() => freezeMutation.mutate({ id: restaurant.id, frozen: false })}>Odmrzni</Button>
                          : <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setFreezing(restaurant)}><Snowflake className="h-4 w-4" /> Zamrzni</Button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader><DialogTitle>Novi restoran</DialogTitle><DialogDescription>Restoran na upisanu e-adresu dobiva poveznicu za kreiranje lozinke i tim se računom prijavljuje u svoj prostor.</DialogDescription></DialogHeader>
          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-2"><Label htmlFor="restaurant-name">Naziv restorana</Label><Input id="restaurant-name" name="name" required minLength={2} maxLength={80} autoComplete="off" /></div>
            <div className="grid gap-2"><Label htmlFor="restaurant-email">E-adresa restorana</Label><Input id="restaurant-email" name="email" type="email" required maxLength={254} autoComplete="off" /></div>
            <div className="grid gap-2"><Label htmlFor="restaurant-cuisine">Vrsta kuhinje</Label><Input id="restaurant-cuisine" name="cuisine" maxLength={80} autoComplete="off" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2"><Label htmlFor="restaurant-street">Ulica i broj</Label><Input id="restaurant-street" name="street" required minLength={2} maxLength={120} autoComplete="off" /></div>
              <div className="grid gap-2"><Label htmlFor="restaurant-city">Grad</Label><Input id="restaurant-city" name="city" required minLength={2} maxLength={60} autoComplete="off" /></div>
            </div>
            <Button type="submit" disabled={createMutation.isPending} className="rounded-2xl">{createMutation.isPending ? "Šaljem pozivnicu…" : "Dodaj restoran i pošalji poveznicu"}</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={exporting !== null} onOpenChange={(open) => { if (!open) setExporting(null); }}>
        {exporting && data.ready && (
          <DialogContent>
            <DialogHeader><DialogTitle>{exporting.name}</DialogTitle><DialogDescription>Excel tablica za svako obračunsko razdoblje: kod svake narudžbe i iznos nakon oduzete provizije.</DialogDescription></DialogHeader>
            <ul className="grid max-h-[60vh] gap-2 overflow-y-auto">
              {exportPeriods(data.current, data.recordedFor(exporting.id)).map((period) => {
                const row = data.payoutFor(exporting, period);
                return (
                  <li key={period} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border p-3">
                    <div className="min-w-0"><p className="font-semibold">{periodLabel(period)}</p><p className="text-xs text-muted-foreground">Promet {money(row.grossCents)} · narudžbi {row.orders}</p></div>
                    <Button variant="outline" size="sm" className="rounded-xl" aria-label={`Preuzmi Excel za ${periodLabel(period)}`} onClick={() => void downloadPayoutSheet(row)}><Download className="h-4 w-4" /> Excel</Button>
                  </li>
                );
              })}
            </ul>
          </DialogContent>
        )}
      </Dialog>

      <AlertDialog open={freezing !== null} onOpenChange={(open) => { if (!open) setFreezing(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Zamrznuti {freezing?.name}?</AlertDialogTitle><AlertDialogDescription>Restoran nestaje iz ponude i ne može primati nove narudžbe dok ga ne odmrznete. Njegove isplate ostaju vidljive.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Odustani</AlertDialogCancel>
            <AlertDialogAction disabled={freezeMutation.isPending} onClick={(event) => { event.preventDefault(); if (freezing) freezeMutation.mutate({ id: freezing.id, frozen: true }); }}>Zamrzni</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

export function AdminPayouts({ restaurantId, period, onNavigate }: { restaurantId: string | undefined; period: string | undefined; onNavigate: (search: AdminSearch) => void }) {
  const data = useAdminData();
  const [open, setOpen] = useState<{ restaurantId: string; period: string } | null>(null);
  if (!data.ready) return <section><h1 className="font-display text-3xl font-bold sm:text-4xl">Isplate</h1><LoadState error={data.error} /></section>;
  const selectedPeriod = period === ALL || (period && data.periods.includes(period)) ? period : data.current;
  const selectedRestaurant = data.restaurants.some((item) => item.id === restaurantId) ? restaurantId : undefined;
  const rows = (selectedPeriod === ALL ? data.periods : [selectedPeriod]).flatMap((item) => data.rowsFor(item)).filter((row) => !selectedRestaurant || row.restaurant.id === selectedRestaurant);
  const totals = summarize(rows);
  const now = new Date();
  const opened = open && data.rowsFor(open.period).find((row) => row.restaurant.id === open.restaurantId);
  const go = (next: { restoran?: string | undefined; razdoblje?: string | undefined }) => {
    const restoran = "restoran" in next ? next.restoran : selectedRestaurant;
    const razdoblje = "razdoblje" in next ? next.razdoblje : selectedPeriod;
    onNavigate({ tab: "isplate", ...(restoran ? { restoran } : {}), ...(razdoblje ? { razdoblje } : {}) });
  };
  return (
    <section aria-labelledby="admin-payouts">
      <h1 id="admin-payouts" className="font-display text-3xl font-bold sm:text-4xl">Isplate</h1>
      <p className="mt-2 text-muted-foreground">Otvorite isplatu za pregled, prilagodbu prometa i označavanje isplate.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:max-w-2xl">
        <div className="grid gap-2"><Label htmlFor="payout-period">Razdoblje</Label>
          <Select value={selectedPeriod} onValueChange={(value) => go({ razdoblje: value })}>
            <SelectTrigger id="payout-period" className="h-11 rounded-2xl bg-card"><SelectValue /></SelectTrigger>
            <SelectContent>{data.periods.map((item) => <SelectItem key={item} value={item}>{periodLabel(item)}{item === data.current ? " (tekuće)" : ""}</SelectItem>)}<SelectItem value={ALL}>Sva razdoblja</SelectItem></SelectContent>
          </Select>
        </div>
        <div className="grid gap-2"><Label htmlFor="payout-restaurant">Restoran</Label>
          <Select value={selectedRestaurant ?? ALL} onValueChange={(value) => go({ restoran: value === ALL ? undefined : value })}>
            <SelectTrigger id="payout-restaurant" className="h-11 rounded-2xl bg-card"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value={ALL}>Svi restorani</SelectItem>{data.restaurants.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Stat label="Ukupan promet" value={money(totals.gross)} note={`Narudžbi: ${totals.orders}`} />
        <Stat label="Provizija" value={money(totals.commission)} />
        <Stat label="Za isplatu" value={money(totals.payout)} />
      </div>
      {rows.length === 0 ? <p className="mt-6 text-sm text-muted-foreground">Nema isplata za odabrani prikaz.</p> : (
        <div className="mt-6 overflow-hidden rounded-3xl border border-border/70 bg-card shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
                <tr>{["Restoran", "Razdoblje", "Narudžbe", "Promet", "Provizija", "Za isplatu", "Status", "Akcija"].map((label) => <th key={label} className="px-5 py-4 font-semibold">{label}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => {
                  const summary = payoutSummary(row.grossCents, row.orders, isPeriodClosed(row.period, now));
                  return (
                    <tr key={`${row.restaurant.id}-${row.period}`}>
                      <td className="px-5 py-4 font-bold">{row.restaurant.name}{row.restaurant.is_frozen && <span className="ml-2 text-xs font-normal text-muted-foreground">zamrznut</span>}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">{periodLabel(row.period)}</td>
                      <td className="px-5 py-4">{row.orders}</td>
                      <td className="whitespace-nowrap px-5 py-4">{money(row.grossCents)}</td>
                      <td className="whitespace-nowrap px-5 py-4">{money(summary.commissionCents)} <span className="text-xs text-muted-foreground">({percent(summary.rate)}{pendingDiscount(row, now) ? " privremeno, 7 % nakon zatvaranja" : ""})</span></td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold">{money(summary.payoutCents)}</td>
                      <td className="px-5 py-4"><StatusBadge tone={row.paidAt ? "good" : "wait"}>{row.paidAt ? "Isplaćeno" : "Na čekanju"}</StatusBadge></td>
                      <td className="px-5 py-4"><Button variant="outline" size="sm" className="rounded-xl" onClick={() => setOpen({ restaurantId: row.restaurant.id, period: row.period })}>Otvori</Button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Dialog open={Boolean(opened)} onOpenChange={(next) => { if (!next) setOpen(null); }}>
        {opened && <PayoutDetails key={`${opened.restaurant.id}-${opened.period}`} row={opened} />}
      </Dialog>
    </section>
  );
}

function PayoutDetails({ row }: { row: PayoutRow }) {
  const settle = useSettle();
  const [gross, setGross] = useState((row.grossCents / 100).toFixed(2).replace(".", ","));
  const [orders, setOrders] = useState(String(row.orders));
  const save = useServerFn(savePayout);
  const mark = useServerFn(setPayoutPaid);
  const key = { restaurantId: row.restaurant.id, periodStart: row.period };
  const saveMutation = useMutation({ mutationFn: (input: { orders: number; grossCents: number }) => save({ data: { ...key, ...input } }), onError: saveFailed, onSuccess: (result) => void settle(result, "Promet je spremljen") });
  const markMutation = useMutation({ mutationFn: (paid: boolean) => mark({ data: { ...key, paid } }), onError: saveFailed, onSuccess: (result, paid) => void settle(result, paid ? "Isplata je označena kao izvršena" : "Isplata je vraćena na čekanje") });
  const closed = isPeriodClosed(row.period, new Date());
  const grossCents = parseEuros(gross);
  const orderCount = /^\d{1,7}$/.test(orders.trim()) ? Number(orders.trim()) : null;
  const valid = grossCents !== null && orderCount !== null;
  const changed = grossCents !== row.grossCents || orderCount !== row.orders;
  const summary = payoutSummary(grossCents ?? row.grossCents, orderCount ?? row.orders, closed);
  const paid = Boolean(row.paidAt);
  const busy = saveMutation.isPending || markMutation.isPending;
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{row.restaurant.name}</DialogTitle>
        <DialogDescription>Isplata za razdoblje {periodLabel(row.period)} {closed ? "Razdoblje je zatvoreno." : "Razdoblje još traje, provizija je privremena."}</DialogDescription>
      </DialogHeader>
      <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); if (valid) saveMutation.mutate({ orders: orderCount, grossCents }); }}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2"><Label htmlFor="payout-gross">Ukupan promet (€)</Label><Input id="payout-gross" inputMode="decimal" value={gross} disabled={paid} aria-invalid={grossCents === null} onChange={(event) => setGross(event.target.value)} /></div>
          <div className="grid gap-2"><Label htmlFor="payout-orders">Broj narudžbi</Label><Input id="payout-orders" inputMode="numeric" value={orders} disabled={paid} aria-invalid={orderCount === null} onChange={(event) => setOrders(event.target.value)} /></div>
        </div>
        {!valid && <p role="alert" className="text-sm text-destructive">Upišite promet u eurima (npr. 1.860,50) i cijeli broj narudžbi.</p>}
        <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 rounded-2xl bg-muted p-4 text-sm">
          <dt className="text-muted-foreground">Provizija ({percent(summary.rate)})</dt><dd>− {money(summary.commissionCents)}</dd>
          <dt className="font-bold">Za isplatu</dt><dd className="font-bold">{money(summary.payoutCents)}</dd>
        </dl>
        {pendingDiscount(row, new Date()) && <p className="text-sm font-semibold text-primary">Restoran je prešao {DISCOUNT_THRESHOLD} narudžbi: nakon zatvaranja razdoblja provizija pada na 7 %.</p>}
        <p className="text-xs text-muted-foreground">Od {DISCOUNT_THRESHOLD} narudžbi u razdoblju provizija je 7 %, inače 10 %; konačna se utvrđuje nakon zatvaranja razdoblja.</p>
        {paid ? <p className="text-sm text-muted-foreground">Isplaćeno {new Date(row.paidAt ?? "").toLocaleDateString("hr-HR", { timeZone: "Europe/Zagreb" })}. Za izmjenu prometa najprije vratite isplatu na čekanje.</p> : null}
        <div className="flex flex-wrap gap-2">
          {!paid && <Button type="submit" disabled={!valid || !changed || busy} className="rounded-2xl">{saveMutation.isPending ? "Spremam…" : "Spremi promet"}</Button>}
          <Button type="button" variant="outline" disabled={busy || (!paid && changed)} onClick={() => markMutation.mutate(!paid)} className="rounded-2xl">{paid ? "Vrati na čekanje" : "Označi isplaćeno"}</Button>
          <Button type="button" variant="outline" onClick={() => void downloadPayoutSheet(row)} className="rounded-2xl"><Download className="h-4 w-4" /> Preuzmi tablicu narudžbi</Button>
        </div>
      </form>
    </DialogContent>
  );
}
