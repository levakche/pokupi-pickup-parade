import { AdminMerchantCatalog } from "@/components/admin-merchant-catalog";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Handshake, LayoutDashboard, LogOut, Menu, ShieldCheck, Store, Wallet } from "lucide-react";
import { toast } from "sonner";

import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { AdminOverview, AdminPayouts, AdminRestaurants, type AdminSearch, type AdminTab } from "@/components/admin-restaurants";
import { supabase } from "@/integrations/supabase/client";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navItems = [
  { id: "pregled", label: "Pregled", icon: LayoutDashboard },
  { id: "restorani", label: "Restorani", icon: Store },
  { id: "isplate", label: "Isplate", icon: Wallet },
  { id: "katalog", label: "Katalog restorana", icon: Store },
  { id: "prijave", label: "Prijave za partnerstvo", icon: Handshake },
] as const;

export function AdminPortal({ tab, restaurantId, period, onNavigate }: { tab: string; restaurantId: string | undefined; period: string | undefined; onNavigate: (search: AdminSearch) => void }) {
  const activeTab: AdminTab = navItems.some((item) => item.id === tab) ? (tab as AdminTab) : "pregled";
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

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

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-[4.5rem] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <BrandLogo uploadedMark />
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 text-sm font-semibold text-muted-foreground sm:flex">
              <ShieldCheck className="h-4 w-4 text-primary" /> Administratorski pristup
            </span>
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild><Button type="button" variant="outline" size="icon" aria-label="Otvori admin izbornik"><Menu className="h-5 w-5" /></Button></SheetTrigger>
              <SheetContent side="right" className="flex w-[min(90vw,360px)] flex-col overflow-y-auto">
                <SheetHeader className="text-left"><SheetTitle>Admin izbornik</SheetTitle><SheetDescription>Sve administratorske funkcionalnosti na jednom mjestu.</SheetDescription></SheetHeader>
                <nav aria-label="Izbornik administratora" className="mt-6 grid gap-6">
                  {[{ label: "Sustav", ids: ["pregled", "katalog"] }, { label: "Restorani i obračuni", ids: ["restorani", "isplate"] }, { label: "Partnerstva", ids: ["prijave"] }].map((group) => <div key={group.label}>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{group.label}</p>
                    <div className="grid gap-1">{navItems.filter((item) => group.ids.includes(item.id)).map((item) => {
                      const Icon = item.icon;
                      return <button key={item.id} type="button" aria-current={item.id === activeTab ? "page" : undefined} onClick={() => { onNavigate({ tab: item.id }); setMenuOpen(false); }} className={cn("flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring", item.id === activeTab ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted")}><Icon className="h-5 w-5 shrink-0" />{item.label}</button>;
                    })}</div>
                  </div>)}
                </nav>
                <div className="mt-auto border-t border-border pt-5"><Button variant="outline" className="w-full justify-start" disabled={isSigningOut} onClick={() => void handleSignOut()}><LogOut className="h-4 w-4" />{isSigningOut ? "Odjavljivanje…" : "Odjava"}</Button></div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1440px]">
      <main className="min-w-0 px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
        {activeTab === "pregled" && <AdminOverview />}
        {activeTab === "restorani" && <AdminRestaurants onNavigate={onNavigate} />}
        {activeTab === "isplate" && <AdminPayouts restaurantId={restaurantId} period={period} onNavigate={onNavigate} />}
        {activeTab === "katalog" && <AdminMerchantCatalog />}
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
          <li key={item.id} className="rounded-xl border border-border bg-card p-5">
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
