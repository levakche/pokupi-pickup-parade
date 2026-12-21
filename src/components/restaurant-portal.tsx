import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Download,
  Edit3,
  FileText,
  LayoutDashboard,
  Menu as MenuIcon,
  Plus,
  Settings,
  Store,
  WalletCards,
} from "lucide-react";
import { toast } from "sonner";

import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { calculateCommission, DISCOUNT_THRESHOLD, getBillingPeriod } from "@/lib/commission";
import { downloadBlob } from "@/lib/download";
import { formatPrice, getRestaurant, type MenuItem } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

export type RestaurantTab =
  "narudzbe" | "jelovnik" | "radno-vrijeme" | "uvid" | "isplate" | "postavke";

const navItems: { id: RestaurantTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "narudzbe", label: "Narudžbe", icon: LayoutDashboard },
  { id: "jelovnik", label: "Jelovnik", icon: MenuIcon },
  { id: "radno-vrijeme", label: "Radno vrijeme", icon: Clock3 },
  { id: "uvid", label: "Uvid", icon: BarChart3 },
  { id: "isplate", label: "Isplate", icon: WalletCards },
  { id: "postavke", label: "Postavke", icon: Settings },
];

type OrderStatus = "Novo" | "Primljeno" | "Priprema se" | "Spremno";
type DemoOrder = {
  id: string;
  code: string;
  customer: string;
  items: string;
  total: number;
  time: string;
  status: OrderStatus;
};

const initialOrders: DemoOrder[] = [
  {
    id: "1",
    code: "PK-2481",
    customer: "Ana Horvat",
    items: "1× Margherita · 1× Tiramisu",
    total: 14.3,
    time: "18:30",
    status: "Novo",
  },
  {
    id: "2",
    code: "PK-2480",
    customer: "Marko Marić",
    items: "2× Diavola · 1× Krumpirići",
    total: 27.5,
    time: "18:15",
    status: "Priprema se",
  },
  {
    id: "3",
    code: "PK-2479",
    customer: "Ivana K.",
    items: "1× Ortolana",
    total: 11.5,
    time: "18:00",
    status: "Spremno",
  },
];

const week = [
  ["Ponedjeljak", "11:00–22:00"],
  ["Utorak", "11:00–22:00"],
  ["Srijeda", "11:00–22:00"],
  ["Četvrtak", "11:00–22:00"],
  ["Petak", "11:00–23:00"],
  ["Subota", "12:00–23:00"],
  ["Nedjelja", "12:00–21:00"],
];

export function RestaurantPortal({
  tab,
  onTabChange,
}: {
  tab: string;
  onTabChange: (tab: RestaurantTab) => void;
}) {
  const restaurant = getRestaurant("pizzeria-mondo")!;
  const [orders, setOrders] = useState(initialOrders);
  const [menuItems, setMenuItems] = useState(restaurant.menu);
  const [soldOut, setSoldOut] = useState<string[]>([]);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [paused, setPaused] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [openDays, setOpenDays] = useState(week.map(() => true));
  const [holiday, setHoliday] = useState(false);
  const [deliveryEnabled, setDeliveryEnabled] = useState(true);
  const [deliveryFee, setDeliveryFee] = useState("2.50");
  const [iban, setIban] = useState("HR12 1001 0051 8600 0012 3");
  const [accountName, setAccountName] = useState("Pizzeria Mondo d.o.o.");
  const activeTab = navItems.find((item) => item.id === tab)?.id ?? "narudzbe";
  const period = getBillingPeriod(new Date(2026, 11, 21));
  const commission = calculateCommission(1860, 180, false);
  const progress = Math.min(100, (180 / DISCOUNT_THRESHOLD) * 100);

  function updateOrder(id: string, nextStatus: OrderStatus) {
    setOrders((current) =>
      current.map((order) => (order.id === id ? { ...order, status: nextStatus } : order)),
    );
    toast.success(
      nextStatus === "Spremno" ? "Narudžba je označena kao spremna" : `Status: ${nextStatus}`,
    );
  }

  function playNotification() {
    if (!soundOn) {
      toast.info("Zvuk je isključen");
      return;
    }
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, context.currentTime);
    oscillator.frequency.setValueAtTime(880, context.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.35);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.35);
    window.setTimeout(() => void context.close(), 500);
  }

  function addMenuItem() {
    const newItem: MenuItem = {
      id: `novo-${Date.now()}`,
      name: "Novo jelo",
      description: "Dodaj opis jela",
      price: 0,
      image: restaurant.image,
      category: "Glavna jela",
      allergens: "Nije upisano",
      addons: [],
    };
    setMenuItems((current) => [...current, newItem]);
    setEditingItem(newItem);
  }

  function saveMenuItem() {
    if (!editingItem) return;
    if (!editingItem.name.trim() || editingItem.price <= 0) {
      toast.error("Upiši naziv i cijenu veću od 0");
      return;
    }
    setMenuItems((current) =>
      current.map((item) => (item.id === editingItem.id ? editingItem : item)),
    );
    setEditingItem(null);
    toast.success("Jelo je spremljeno");
  }

  function downloadStatement() {
    const csv = [
      "Pokupi — probni obračun",
      `Restoran;${restaurant.name}`,
      `Razdoblje;${period.label}`,
      "Narudžbe;180",
      "Ukupni promet;1860.00 EUR",
      `Provizija (10%);${commission.commission.toFixed(2)} EUR`,
      `Iznos za isplatu;${commission.payout.toFixed(2)} EUR`,
      "Napomena;Privremeni obračun — stvarna isplata nije izvršena",
    ].join("\n");
    downloadBlob(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
      "pokupi-obracun-16-31-12-2026.csv",
    );
    toast.success("Obračun je preuzet");
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-[4.5rem] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden text-sm font-semibold text-muted-foreground hover:text-foreground sm:block"
            >
              Pogledaj kao kupac
            </Link>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground">
              PM
            </div>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1440px] lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="border-b border-border bg-card lg:min-h-[calc(100vh-4.5rem)] lg:border-b-0 lg:border-r">
          <div className="border-b border-border p-4 lg:border-0 lg:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Prostor restorana
            </p>
            <p className="mt-1 font-bold">{restaurant.name}</p>
          </div>
          <nav
            aria-label="Izbornik restorana"
            className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:p-4"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => onTabChange(item.id)}
                  className={cn(
                    "flex min-h-11 shrink-0 items-center gap-3 rounded-2xl px-4 text-left text-sm font-semibold lg:w-full",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" /> {item.label}
                </button>
              );
            })}
          </nav>
          <div className="m-4 hidden rounded-2xl bg-secondary p-4 text-sm text-secondary-foreground lg:block">
            <p className="font-bold">Trebaš pauzu?</p>
            <p className="mt-1 text-xs leading-relaxed opacity-80">
              Privremeno zaustavi nove narudžbe kad je kuhinja preopterećena.
            </p>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-xs font-semibold">
                {paused ? "Pauza uključena" : "Primaš narudžbe"}
              </span>
              <Switch
                checked={paused}
                onCheckedChange={setPaused}
                aria-label="Pauza za nove narudžbe"
              />
            </div>
          </div>
        </aside>

        <main className="min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                Probni podaci
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
                {navItems.find((item) => item.id === activeTab)?.label}
              </h1>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
              <span
                className={cn("h-2.5 w-2.5 rounded-full", paused ? "bg-warning" : "bg-success")}
              />
              <span className="text-sm font-semibold">
                {paused ? "Pauzirano" : "Primaš narudžbe"}
              </span>
              <Switch checked={paused} onCheckedChange={setPaused} aria-label="Prekidač za pauzu" />
            </div>
          </div>

          {activeTab === "narudzbe" ? (
            <OrdersPanel
              orders={orders}
              soundOn={soundOn}
              setSoundOn={setSoundOn}
              onSound={playNotification}
              onUpdate={updateOrder}
            />
          ) : null}
          {activeTab === "jelovnik" ? (
            <MenuPanel
              items={menuItems}
              soldOut={soldOut}
              onAdd={addMenuItem}
              onEdit={setEditingItem}
              onToggleSoldOut={(id) =>
                setSoldOut((current) =>
                  current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
                )
              }
            />
          ) : null}
          {activeTab === "radno-vrijeme" ? (
            <HoursPanel
              openDays={openDays}
              setOpenDays={setOpenDays}
              holiday={holiday}
              setHoliday={setHoliday}
            />
          ) : null}
          {activeTab === "uvid" ? (
            <InsightsPanel
              period={period.label}
              daysRemaining={period.daysRemaining}
              progress={progress}
              commission={commission}
            />
          ) : null}
          {activeTab === "isplate" ? (
            <PayoutsPanel
              period={period.label}
              iban={iban}
              setIban={setIban}
              accountName={accountName}
              setAccountName={setAccountName}
              commission={commission}
              onDownload={downloadStatement}
            />
          ) : null}
          {activeTab === "postavke" ? (
            <SettingsPanel
              deliveryEnabled={deliveryEnabled}
              setDeliveryEnabled={setDeliveryEnabled}
              deliveryFee={deliveryFee}
              setDeliveryFee={setDeliveryFee}
            />
          ) : null}
        </main>
      </div>

      <Dialog open={editingItem !== null} onOpenChange={(open) => !open && setEditingItem(null)}>
        {editingItem ? (
          <DialogContent className="rounded-3xl">
            <DialogHeader>
              <DialogTitle>Uredi jelo</DialogTitle>
              <DialogDescription>Promjene se odnose samo na probni jelovnik.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Naziv jela</Label>
                <Input
                  id="edit-name"
                  value={editingItem.name}
                  onChange={(event) => setEditingItem({ ...editingItem, name: event.target.value })}
                  className="mt-2 rounded-xl"
                />
              </div>
              <div>
                <Label htmlFor="edit-price">Cijena (EUR)</Label>
                <Input
                  id="edit-price"
                  type="number"
                  min="0"
                  step="0.1"
                  value={editingItem.price}
                  onChange={(event) =>
                    setEditingItem({ ...editingItem, price: Number(event.target.value) })
                  }
                  className="mt-2 rounded-xl"
                />
              </div>
              <div>
                <Label htmlFor="edit-allergens">Alergeni</Label>
                <Input
                  id="edit-allergens"
                  value={editingItem.allergens}
                  onChange={(event) =>
                    setEditingItem({ ...editingItem, allergens: event.target.value })
                  }
                  className="mt-2 rounded-xl"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={saveMenuItem} className="rounded-xl">
                Spremi promjene
              </Button>
            </DialogFooter>
          </DialogContent>
        ) : null}
      </Dialog>
    </div>
  );
}

function OrdersPanel({
  orders,
  soundOn,
  setSoundOn,
  onSound,
  onUpdate,
}: {
  orders: DemoOrder[];
  soundOn: boolean;
  setSoundOn: (value: boolean) => void;
  onSound: () => void;
  onUpdate: (id: string, status: OrderStatus) => void;
}) {
  return (
    <section>
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Nove narudžbe"
          value={String(orders.filter((order) => order.status === "Novo").length)}
        />
        <StatCard
          label="U pripremi"
          value={String(orders.filter((order) => order.status === "Priprema se").length)}
        />
        <StatCard
          label="Spremno za preuzimanje"
          value={String(orders.filter((order) => order.status === "Spremno").length)}
        />
      </div>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Narudžbe u tijeku</h2>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl"
            onClick={() => setSoundOn(!soundOn)}
          >
            <Bell className="h-4 w-4" /> Zvuk {soundOn ? "uključen" : "isključen"}
          </Button>
          <Button variant="ghost" size="sm" className="rounded-xl" onClick={onSound}>
            Testiraj
          </Button>
        </div>
      </div>
      <div className="mt-4 space-y-4">
        {orders.map((order) => {
          const nextStatus: OrderStatus | null =
            order.status === "Novo"
              ? "Primljeno"
              : order.status === "Primljeno"
                ? "Priprema se"
                : order.status === "Priprema se"
                  ? "Spremno"
                  : null;
          const actionLabel =
            order.status === "Novo"
              ? "Prihvati narudžbu"
              : order.status === "Primljeno"
                ? "Počni pripremu"
                : order.status === "Priprema se"
                  ? "Označi spremnim"
                  : "Narudžba spremna";
          return (
            <article
              key={order.id}
              className="rounded-3xl border border-border/70 bg-card p-5 shadow-soft"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-xl font-bold">{order.code}</h3>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {order.customer} · preuzimanje u {order.time}
                  </p>
                </div>
                <span className="text-lg font-bold">{formatPrice(order.total)}</span>
              </div>
              <p className="mt-4 rounded-2xl bg-muted px-4 py-3 text-sm">{order.items}</p>
              <div className="mt-4 flex justify-end">
                <Button
                  disabled={!nextStatus}
                  onClick={() => nextStatus && onUpdate(order.id, nextStatus)}
                  className="h-11 rounded-2xl px-5"
                >
                  {nextStatus ? (
                    <ChevronRight className="h-4 w-4" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}{" "}
                  {actionLabel}
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function MenuPanel({
  items,
  soldOut,
  onAdd,
  onEdit,
  onToggleSoldOut,
}: {
  items: MenuItem[];
  soldOut: string[];
  onAdd: () => void;
  onEdit: (item: MenuItem) => void;
  onToggleSoldOut: (id: string) => void;
}) {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Jelovnik</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Uredi cijene, alergene i dostupnost jela.
          </p>
        </div>
        <Button onClick={onAdd} className="rounded-2xl">
          <Plus className="h-4 w-4" /> Novo jelo
        </Button>
      </div>
      <div className="mt-5 space-y-3">
        {items.map((item) => {
          const isSoldOut = soldOut.includes(item.id);
          return (
            <article
              key={item.id}
              className={cn(
                "flex gap-4 rounded-3xl border border-border/70 bg-card p-4 shadow-soft",
                isSoldOut && "opacity-65",
              )}
            >
              <img
                src={item.image}
                alt=""
                className="h-20 w-20 shrink-0 rounded-2xl object-cover sm:h-24 sm:w-24"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold">{item.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatPrice(item.price)} · {item.category}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl"
                    onClick={() => onEdit(item)}
                  >
                    <Edit3 className="h-4 w-4" /> Uredi
                  </Button>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-muted-foreground">Alergeni: {item.allergens}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold">Rasprodano</span>
                    <Switch
                      checked={isSoldOut}
                      onCheckedChange={() => onToggleSoldOut(item.id)}
                      aria-label={`Rasprodano: ${item.name}`}
                    />
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function HoursPanel({
  openDays,
  setOpenDays,
  holiday,
  setHoliday,
}: {
  openDays: boolean[];
  setOpenDays: (days: boolean[]) => void;
  holiday: boolean;
  setHoliday: (value: boolean) => void;
}) {
  return (
    <section>
      <h2 className="text-lg font-bold">Tjedni raspored</h2>
      <p className="mt-1 text-sm text-muted-foreground">Postavi kada kupci mogu naručiti.</p>
      <div className="mt-5 overflow-hidden rounded-3xl border border-border/70 bg-card shadow-soft">
        {week.map(([day, hours], index) => (
          <div
            key={day}
            className="flex items-center gap-4 border-b border-border p-4 last:border-0 sm:px-5"
          >
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{day}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {openDays[index] ? hours : "Zatvoreno"}
              </p>
            </div>
            <Switch
              checked={openDays[index] ?? false}
              onCheckedChange={(checked) =>
                setOpenDays(openDays.map((open, dayIndex) => (dayIndex === index ? checked : open)))
              }
              aria-label={`Radno vrijeme: ${day}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-5 rounded-3xl border border-border/70 bg-card p-5 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold">Praznici i iznimke</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {holiday ? "25.12. — zatvoreno" : "Nema posebnih iznimki za ovaj tjedan."}
            </p>
          </div>
          <Button
            variant="outline"
            className="rounded-2xl"
            onClick={() => {
              setHoliday(!holiday);
              toast.success(holiday ? "Iznimka je uklonjena" : "Praznik je dodan");
            }}
          >
            <CalendarDays className="h-4 w-4" /> {holiday ? "Ukloni praznik" : "Dodaj praznik"}
          </Button>
        </div>
      </div>
    </section>
  );
}

function InsightsPanel({
  period,
  daysRemaining,
  progress,
  commission,
}: {
  period: string;
  daysRemaining: number;
  progress: number;
  commission: ReturnType<typeof calculateCommission>;
}) {
  const topItems = [
    ["Margherita", 86, "412,00 €"],
    ["Diavola", 64, "384,00 €"],
    ["Ortolana", 38, "218,50 €"],
  ];
  return (
    <section>
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Narudžbe danas" value="42" />
        <StatCard label="Promet danas" value="428,50 €" />
        <StatCard label="Prosječna narudžba" value="10,20 €" />
      </div>
      <div className="mt-5 rounded-3xl border border-border/70 bg-card p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Obračunsko razdoblje
            </p>
            <h2 className="mt-1 text-xl font-bold">{period}</h2>
          </div>
          <span className="rounded-full bg-muted px-3 py-1.5 text-xs font-semibold text-muted-foreground">
            Još {daysRemaining} dana
          </span>
        </div>
        <div className="mt-6 flex items-end justify-between gap-4">
          <div>
            <p className="font-display text-4xl font-bold">
              180 <span className="text-lg font-normal text-muted-foreground">od 250</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Još 70 narudžbi do provizije od 7 % na cijelo razdoblje.
            </p>
          </div>
          <span className="shrink-0 text-sm font-bold text-primary">10 %</span>
        </div>
        <Progress value={progress} className="mt-4 h-3 bg-secondary" />
        <p className="mt-3 text-xs text-muted-foreground">
          Privremeni obračun do zatvaranja razdoblja. Konačna stopa utvrđuje se na kraju.
        </p>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Najprodavanija jela</h2>
          <div className="mt-5 space-y-5">
            {topItems.map(([name, count, revenue]) => (
              <div key={name}>
                <div className="flex justify-between gap-3 text-sm">
                  <span className="font-semibold">{name}</span>
                  <span className="text-muted-foreground">{count} narudžbi</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Number(count)}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{revenue}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Brz uvid</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Ukupan promet razdoblja</dt>
              <dd className="font-bold">1.860,00 €</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Privremena provizija</dt>
              <dd className="font-bold">{formatPrice(commission.commission)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Procijenjena isplata</dt>
              <dd className="font-bold text-primary">{formatPrice(commission.payout)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

function PayoutsPanel({
  period,
  iban,
  setIban,
  accountName,
  setAccountName,
  commission,
  onDownload,
}: {
  period: string;
  iban: string;
  setIban: (value: string) => void;
  accountName: string;
  setAccountName: (value: string) => void;
  commission: ReturnType<typeof calculateCommission>;
  onDownload: () => void;
}) {
  return (
    <section>
      <div className="rounded-3xl bg-primary p-5 text-primary-foreground shadow-soft sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] opacity-80">
          Trenutno obračunsko razdoblje
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold">Razdoblje: {period}</h2>
        <p className="mt-2 text-sm opacity-85">
          Isplata se izvršava 1. siječnja 2027., nakon zatvaranja razdoblja.
        </p>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-soft sm:p-6">
          <h2 className="text-lg font-bold">Podaci za isplatu</h2>
          <div className="mt-5 space-y-4">
            <div>
              <Label htmlFor="account-name">Naziv računa</Label>
              <Input
                id="account-name"
                value={accountName}
                onChange={(event) => setAccountName(event.target.value)}
                className="mt-2 rounded-xl"
              />
            </div>
            <div>
              <Label htmlFor="iban">IBAN</Label>
              <Input
                id="iban"
                value={iban}
                onChange={(event) => setIban(event.target.value)}
                className="mt-2 rounded-xl"
              />
            </div>
            <Button
              onClick={() => toast.success("Podaci za isplatu su spremljeni")}
              className="rounded-2xl"
            >
              Spremi podatke
            </Button>
          </div>
        </div>
        <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-soft sm:p-6">
          <h2 className="text-lg font-bold">Stanje razdoblja</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Ukupni promet</dt>
              <dd className="font-bold">1.860,00 €</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Provizija (10 %)</dt>
              <dd className="font-bold">{formatPrice(commission.commission)}</dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-border pt-3 text-base">
              <dt className="font-bold">Za isplatu</dt>
              <dd className="font-bold text-primary">{formatPrice(commission.payout)}</dd>
            </div>
          </dl>
          <Button onClick={onDownload} variant="outline" className="mt-5 w-full rounded-2xl">
            <Download className="h-4 w-4" /> Preuzmi obračun
          </Button>
        </div>
      </div>
      <div className="mt-5 rounded-3xl border border-border/70 bg-card p-5 shadow-soft sm:p-6">
        <h2 className="text-lg font-bold">Prošle isplate</h2>
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted p-4">
            <div>
              <p className="font-semibold">1.–15. 12. 2026.</p>
              <p className="text-sm text-muted-foreground">Isplata: 1.248,60 €</p>
            </div>
            <span className="rounded-full bg-success/10 px-3 py-1.5 text-xs font-bold text-success">
              Isplaćeno
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted p-4">
            <div>
              <p className="font-semibold">16.–30. 11. 2026.</p>
              <p className="text-sm text-muted-foreground">Isplata: 1.102,40 €</p>
            </div>
            <span className="rounded-full bg-success/10 px-3 py-1.5 text-xs font-bold text-success">
              Isplaćeno
            </span>
          </div>
        </div>
        <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <FileText className="h-4 w-4" /> Stvarne isplate nisu uključene u probnu verziju.
        </p>
      </div>
    </section>
  );
}

function SettingsPanel({
  deliveryEnabled,
  setDeliveryEnabled,
  deliveryFee,
  setDeliveryFee,
}: {
  deliveryEnabled: boolean;
  setDeliveryEnabled: (value: boolean) => void;
  deliveryFee: string;
  setDeliveryFee: (value: string) => void;
}) {
  return (
    <section className="max-w-2xl">
      <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-soft sm:p-6">
        <div className="flex items-start gap-3">
          <Store className="mt-1 h-5 w-5 text-primary" />
          <div>
            <h2 className="text-lg font-bold">Način narudžbe</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pokupi je uvijek dostupan. Dostavu možeš uključiti ako je imaš.
            </p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-5">
          <div>
            <p className="font-semibold">Nudimo dostavu</p>
            <p className="text-sm text-muted-foreground">Prikaži opciju Dostava kupcima.</p>
          </div>
          <Switch
            checked={deliveryEnabled}
            onCheckedChange={setDeliveryEnabled}
            aria-label="Nudimo dostavu"
          />
        </div>
        {deliveryEnabled ? (
          <div className="mt-5">
            <Label htmlFor="delivery-fee">Cijena dostave (EUR)</Label>
            <Input
              id="delivery-fee"
              type="number"
              min="0"
              step="0.1"
              value={deliveryFee}
              onChange={(event) => setDeliveryFee(event.target.value)}
              className="mt-2 max-w-xs rounded-xl"
            />
          </div>
        ) : null}
      </div>
      <div className="mt-5 rounded-3xl border border-border/70 bg-card p-5 shadow-soft sm:p-6">
        <h2 className="text-lg font-bold">Integracije</h2>
        <div className="mt-4 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-muted p-4">
            <span>Stvarno online plaćanje</span>
            <span className="text-xs font-semibold text-muted-foreground">Uskoro</span>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-muted p-4">
            <span>Fiskalizacija</span>
            <span className="text-xs font-semibold text-muted-foreground">Uskoro</span>
          </div>
        </div>
        <Button
          onClick={() => toast.success("Postavke su spremljene")}
          className="mt-5 rounded-2xl"
        >
          Spremi postavke
        </Button>
      </div>
    </section>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-border/70 bg-card p-4 shadow-soft sm:p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-1 text-xs font-bold",
        status === "Novo" && "bg-warning/15 text-warning",
        status === "Spremno" && "bg-success/10 text-success",
        (status === "Primljeno" || status === "Priprema se") &&
          "bg-secondary text-secondary-foreground",
      )}
    >
      {status}
    </span>
  );
}
