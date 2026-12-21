import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Check, Download, Eye, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { calculateCommission } from "@/lib/commission";
import { downloadBlob } from "@/lib/download";
import { formatPrice, getRestaurant } from "@/lib/demo-data";
import { supabase } from "@/integrations/supabase/client";

const rows = [
  { id: "pizzeria-mondo", orders: 180, gross: 1860 },
  { id: "burger-bb", orders: 252, gross: 2480 },
  { id: "wok-wok", orders: 96, gross: 940 },
  { id: "zelena-zdjelica", orders: 310, gross: 2960 },
  { id: "pekara-mlinar", orders: 143, gross: 720 },
];

export function AdminPortal() {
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
          <BrandLogo />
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
      <main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Probni podaci · 16.–31. 12. 2026.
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
        <section
          className="mt-8 overflow-hidden rounded-3xl border border-border/70 bg-card shadow-soft"
          aria-labelledby="admin-restaurants"
        >
          <div className="border-b border-border p-5 sm:p-6">
            <h2 id="admin-restaurants" className="text-lg font-bold">
              Restorani i obračunsko razdoblje
            </h2>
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
        </section>
        <p className="mt-5 text-xs text-muted-foreground">
          Stvarne isplate, plaćanja i fiskalizacija nisu uključeni u ovu probnu verziju.
        </p>
      </main>
    </div>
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
