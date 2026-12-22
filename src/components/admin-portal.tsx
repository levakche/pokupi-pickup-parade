import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Check, Download, Eye, Handshake, LayoutDashboard, ShieldCheck, Store } from "lucide-react";
import { toast } from "sonner";

import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { calculateCommission } from "@/lib/commission";
import { downloadBlob } from "@/lib/download";
import { formatPrice, getRestaurant } from "@/lib/demo-data";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export type AdminTab = "pregled" | "restorani" | "prijave";
const navItems = [
  { id: "pregled", label: "Pregled", icon: LayoutDashboard },
  { id: "restorani", label: "Restorani i isplate", icon: Store },
  { id: "prijave", label: "Prijave za partnerstvo", icon: Handshake },
] as const;

const rows = [
  { id: "pizzeria-mondo", orders: 180, gross: 1860 },
  { id: "burger-bb", orders: 252, gross: 2480 },
  { id: "wok-wok", orders: 96, gross: 940 },
  { id: "zelena-zdjelica", orders: 310, gross: 2960 },
  { id: "pekara-mlinar", orders: 143, gross: 720 },
];

export function AdminPortal({ tab, onTabChange }: { tab: string; onTabChange: (tab: AdminTab) => void }) {
  const activeTab: AdminTab = navItems.some((item) => item.id === tab) ? (tab as AdminTab) : "pregled";
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [paid, setPaid] = useState<string[]>(["pekara-mlinar"]);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const totalOrders = rows.reduce((sum, row) => sum + row.orders, 0);
  const totalGross = rows.reduce((sum, row) => sum + row.gross, 0);
  const totalCommission = rows.reduce(
    (sum, row) => sum + calculateCommission(row.gross, row.orders, false).commission,
    0,
  );

  function markPaid(id: string) {
    setPaid((current) => (current.includes(id) ? current : [...current, id]));
    toast.success("Isplata je označena kao izvršena");
  }

  async function handleSignOut() {
    setIsSigningOut(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();

    if (error) {
      toast.error("Odjava nije uspjela. Pokušajte ponovno.");
      setIsSigningOut(false);
      return;
    }

    await navigate({ to: "/auth", replace: true });
  }

  function downloadOverview() {
    const csv = [
      "Restoran;Narudžbe;Promet;Privremena provizija;Iznos za isplatu;Status",
      ...rows.map((row) => {
        const restaurant = getRestaurant(row.id)!;
        const summary = calculateCommission(row.gross, row.orders, false);
        return `${restaurant.name};${row.orders};${row.gross.toFixed(2)};${summary.commission.toFixed(2)};${summary.payout.toFixed(2)};${paid.includes(row.id) ? "Isplaćeno" : "Na čekanju"}`;
      }),
    ].join("\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "pokupi-admin-pregled.csv");
    toast.success("Pregled je preuzet");
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-[4.5rem] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <BrandLogo uploadedMark />
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 text-sm font-semibold text-muted-foreground sm:flex">
              <ShieldCheck className="h-4 w-4 text-primary" /> Administratorski pristup
            </span>
            <Button
              type="button"
              variant="ghost"
              disabled={isSigningOut}
              onClick={() => void handleSignOut()}
              className="rounded-xl px-3 text-sm font-semibold text-muted-foreground"
            >
              {isSigningOut ? "Odjavljivanje…" : "Odjava"}
            </Button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1440px] lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="border-b border-border bg-card lg:min-h-[calc(100vh-4.5rem)] lg:border-b-0 lg:border-r">
          <div className="hidden border-b border-border p-5 lg:block">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Admin prostor</p>
            <p className="mt-1 font-bold">Pokupi</p>
          </div>
          <nav aria-label="Izbornik administratora" className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:p-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.id === activeTab;
              return (
                <button key={item.id} type="button" aria-current={active ? "page" : undefined} onClick={() => onTabChange(item.id)}
                  className={cn("flex min-h-11 shrink-0 items-center gap-3 rounded-2xl px-4 text-left text-sm font-semibold lg:w-full", active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground")}>
                  <Icon className="h-4 w-4" /> {item.label}
                </button>
              );
            })}
          </nav>
        </aside>
      <main className="min-w-0 px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
        {activeTab === "pregled" && <>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              16.–31. 12. 2026.
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold">Pregled sustava</h1>
            <p className="mt-2 text-muted-foreground">
              Svi restorani, narudžbe, provizije i isplate na jednom mjestu.
            </p>
          </div>
          <Button onClick={downloadOverview} variant="outline" className="rounded-2xl">
            <Download className="h-4 w-4" /> Preuzmi pregled
          </Button>
        </div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Restorana" value="5" />
          <Stat label="Narudžbe u razdoblju" value={String(totalOrders)} />
          <Stat label="Ukupan promet" value={formatPrice(totalGross)} />
          <Stat label="Privremena provizija" value={formatPrice(totalCommission)} />
        </div>
        </>}
        {activeTab === "restorani" && <section
          className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-soft"
          aria-labelledby="admin-restaurants"
        >
          <div className="border-b border-border p-5 sm:p-6">
            <h1 id="admin-restaurants" className="text-lg font-bold">
              Restorani i obračunsko razdoblje
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Provizija se konačno utvrđuje nakon zatvaranja razdoblja.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-4 font-semibold">Restoran</th>
                  <th className="px-5 py-4 font-semibold">Razdoblje</th>
                  <th className="px-5 py-4 font-semibold">Narudžbe</th>
                  <th className="px-5 py-4 font-semibold">Promet</th>
                  <th className="px-5 py-4 font-semibold">Provizija</th>
                  <th className="px-5 py-4 font-semibold">Isplata</th>
                  <th className="px-5 py-4 font-semibold">Akcija</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => {
                  const restaurant = getRestaurant(row.id)!;
                  const summary = calculateCommission(row.gross, row.orders, false);
                  const isPaid = paid.includes(row.id);
                  return (
                    <tr key={row.id} className="align-middle">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={restaurant.image}
                            alt=""
                            className="h-10 w-10 rounded-xl object-cover"
                          />
                          <div>
                            <p className="font-bold">{restaurant.name}</p>
                            <p className="text-xs text-muted-foreground">{restaurant.cuisine}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">16.–31. 12.</td>
                      <td className="px-5 py-4 font-semibold">
                        {row.orders}
                        <span className="ml-2 text-xs font-normal text-muted-foreground">
                          {row.orders >= 250 ? "7 % nakon zatvaranja" : "10 % privremeno"}
                        </span>
                      </td>
                      <td className="px-5 py-4">{formatPrice(row.gross)}</td>
                      <td className="px-5 py-4">{formatPrice(summary.commission)}</td>
                      <td className="px-5 py-4">
                        <span
                          className={
                            isPaid
                              ? "rounded-full bg-success/10 px-2.5 py-1 text-xs font-bold text-success"
                              : "rounded-full bg-warning/15 px-2.5 py-1 text-xs font-bold text-warning"
                          }
                        >
                          {isPaid ? "Isplaćeno" : "Na čekanju"}
                        </span>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {formatPrice(summary.payout)}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <Button
                            asChild
                            variant="ghost"
                            size="icon"
                            aria-label={`Otvori ${restaurant.name}`}
                            className="rounded-xl"
                          >
                            <Link to="/restoran/$restaurantId" params={{ restaurantId: row.id }}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isPaid}
                            onClick={() => markPaid(row.id)}
                            className="rounded-xl"
                          >
                            <Check className="h-4 w-4" /> {isPaid ? "Izvršeno" : "Označi isplaćeno"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>}
        {activeTab === "prijave" && <PartnerApplications />}
      </main>
      </div>
    </div>
  );
}

// Restaurant applications from /partnership, newest first; only admins can read them.
function PartnerApplications() {
  const applications = useQuery({ queryKey: ["partner-applications"], queryFn: async () => {
    const { data, error } = await supabase.from("partner_applications").select("id, created_at, owner_name, contact_email, company_oib, restaurant_name, headquarters_address, company_iban, monthly_orders").order("created_at", { ascending: false }).order("id").limit(100);
    if (error) throw new Error("Prijave trenutno nije moguće učitati.");
    return data;
  } });
  return (
    <section aria-labelledby="partner-applications">
      <h1 id="partner-applications" className="font-display text-3xl font-bold sm:text-4xl">Prijave za partnerstvo</h1>
      {applications.isPending ? <p className="mt-4 text-sm text-muted-foreground">Učitavam prijave…</p>
        : applications.error ? <p role="alert" className="mt-4 text-sm text-destructive">{applications.error.message}</p>
        : applications.data.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">Još nema prijava restorana.</p>
        : <ul className="mt-4 grid gap-4 md:grid-cols-2">{applications.data.map((item) => (
          <li key={item.id} className="rounded-3xl border border-border/70 bg-card p-5 shadow-soft">
            <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="text-lg font-bold">{item.restaurant_name}</h3><time dateTime={item.created_at} className="text-xs text-muted-foreground">{new Date(item.created_at).toLocaleString("hr-HR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Zagreb" })}</time></div>
            <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-muted-foreground">Vlasnik</dt><dd className="break-words">{item.owner_name}</dd>
              {item.contact_email && <><dt className="text-muted-foreground">E-adresa</dt><dd className="break-all"><a href={`mailto:${item.contact_email}`} className="underline underline-offset-4">{item.contact_email}</a></dd></>}
              <dt className="text-muted-foreground">OIB</dt><dd>{item.company_oib}</dd>
              <dt className="text-muted-foreground">Sjedište</dt><dd className="break-words">{item.headquarters_address}</dd>
              <dt className="text-muted-foreground">IBAN</dt><dd className="break-all">{item.company_iban}</dd>
              <dt className="text-muted-foreground">Narudžbi mjesečno</dt><dd>{item.monthly_orders}</dd>
            </dl>
          </li>))}</ul>}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-soft">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold">{value}</p>
    </div>
  );
}
