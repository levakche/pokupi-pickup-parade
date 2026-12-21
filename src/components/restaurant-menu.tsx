import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bike,
  Check,
  Clock3,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Store,
} from "lucide-react";
import { toast } from "sonner";

import { CustomerHeader } from "@/components/customer-shell";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatPrice, type MenuAddon, type MenuItem, type Restaurant } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

type CartLine = {
  key: string;
  item: MenuItem;
  quantity: number;
  addons: MenuAddon[];
};

const pickupTimeLabels: Record<string, string> = {
  what: "Što prije",
  "18:30": "Danas u 18:30",
  "19:00": "Danas u 19:00",
  "19:30": "Danas u 19:30",
};

export function RestaurantMenu({ restaurant }: { restaurant: Restaurant }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [orderMode, setOrderMode] = useState<"pickup" | "delivery">("pickup");
  const [pickupTime, setPickupTime] = useState("what");
  const [address, setAddress] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const menuCategories = useMemo(
    () => [...new Set(restaurant.menu.map((item) => item.category))],
    [restaurant.menu],
  );
  const subtotal = cart.reduce(
    (sum, line) =>
      sum +
      line.quantity *
        (line.item.price + line.addons.reduce((addonSum, addon) => addonSum + addon.price, 0)),
    0,
  );
  const deliveryFee = orderMode === "delivery" ? restaurant.deliveryFee : 0;
  const total = subtotal + deliveryFee;
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  function openItem(item: MenuItem) {
    setSelectedItem(item);
    setSelectedAddons([]);
    setQuantity(1);
  }

  function toggleAddon(addonId: string) {
    setSelectedAddons((current) =>
      current.includes(addonId) ? current.filter((id) => id !== addonId) : [...current, addonId],
    );
  }

  function addToCart() {
    if (!selectedItem) return;
    const addons = selectedItem.addons.filter((addon) => selectedAddons.includes(addon.id));
    const key = `${selectedItem.id}:${selectedAddons.slice().sort().join("|")}`;
    setCart((current) => {
      const existing = current.find((line) => line.key === key);
      if (existing) {
        return current.map((line) =>
          line.key === key ? { ...line, quantity: line.quantity + quantity } : line,
        );
      }
      return [...current, { key, item: selectedItem, quantity, addons }];
    });
    setSelectedItem(null);
    toast.success(`${selectedItem.name} je dodano u košaricu`);
  }

  function updateQuantity(key: string, delta: number) {
    setCart((current) =>
      current
        .map((line) => (line.key === key ? { ...line, quantity: line.quantity + delta } : line))
        .filter((line) => line.quantity > 0),
    );
  }

  function confirmOrder() {
    if (cart.length === 0) {
      toast.error("Dodaj barem jedno jelo u košaricu");
      return;
    }
    if (orderMode === "delivery" && !address.trim()) {
      toast.error("Upiši adresu za dostavu");
      return;
    }
    setConfirmed(true);
  }

  return (
    <div className="min-h-screen pb-10">
      <CustomerHeader />
      <main>
        <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Natrag na restorane
          </Link>
        </div>
        <section className="mx-auto mt-5 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-soft">
            <div className="relative h-56 sm:h-72">
              <img
                src={restaurant.image}
                alt={restaurant.name}
                loading="eager"
                fetchPriority="high"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-foreground/65 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-primary-foreground sm:p-7">
                <span className="mb-3 inline-flex rounded-full bg-card/95 px-3 py-1 text-xs font-bold text-foreground">
                  {restaurant.open ? "Otvoreno" : "Trenutno zatvoreno"}
                </span>
                <h1 className="font-display text-3xl font-bold sm:text-4xl">{restaurant.name}</h1>
                <p className="mt-1 text-sm text-primary-foreground/90">{restaurant.cuisine}</p>
              </div>
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
              <div>
                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {restaurant.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-primary" /> {restaurant.address}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 className="h-4 w-4 text-primary" /> {restaurant.prepTime}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-2xl bg-secondary px-4 py-3 text-sm font-semibold text-secondary-foreground">
                {restaurant.delivery ? <Bike className="h-5 w-5" /> : <Store className="h-5 w-5" />}
                {restaurant.delivery ? "Pokupi ili dostava" : "Samo Pokupi"}
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto mt-8 grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8">
          <section aria-labelledby="menu-title">
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                Jelovnik
              </p>
              <h2 id="menu-title" className="mt-1 font-display text-3xl font-bold">
                Što ti se danas jede?
              </h2>
            </div>
            <div className="space-y-9">
              {menuCategories.map((category) => (
                <div key={category}>
                  <h3 className="mb-4 text-lg font-bold">{category}</h3>
                  <div className="space-y-4">
                    {restaurant.menu
                      .filter((item) => item.category === category)
                      .map((item) => (
                        <article
                          key={item.id}
                          className="flex gap-4 rounded-3xl border border-border/70 bg-card p-3 shadow-soft sm:p-4"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            className="h-24 w-24 shrink-0 rounded-2xl object-cover sm:h-32 sm:w-32"
                          />
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <h4 className="font-bold">{item.name}</h4>
                                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                                  {item.description}
                                </p>
                              </div>
                              <span className="shrink-0 text-sm font-bold text-primary">
                                {formatPrice(item.price)}
                              </span>
                            </div>
                            <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                              <span className="hidden text-xs text-muted-foreground sm:block">
                                Alergeni: {item.allergens}
                              </span>
                              <Button
                                size="sm"
                                disabled={!restaurant.open}
                                onClick={() => openItem(item)}
                                className="ml-auto rounded-full px-4"
                              >
                                <Plus className="h-4 w-4" /> Dodaj
                              </Button>
                            </div>
                          </div>
                        </article>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <ShoppingBag className="h-5 w-5 text-primary" /> Tvoja košarica
                </h2>
                <span className="text-sm text-muted-foreground">{cartCount} art.</span>
              </div>
              {cart.length === 0 ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <p className="mt-4 font-semibold">Košarica je prazna</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Dodaj nešto ukusno s jelovnika.
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {cart.map((line) => {
                    const unitPrice =
                      line.item.price + line.addons.reduce((sum, addon) => sum + addon.price, 0);
                    return (
                      <div
                        key={line.key}
                        className="border-b border-border pb-4 last:border-0 last:pb-0"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold">{line.item.name}</p>
                            {line.addons.length > 0 ? (
                              <p className="mt-1 text-xs text-muted-foreground">
                                {line.addons.map((addon) => addon.name).join(", ")}
                              </p>
                            ) : null}
                          </div>
                          <span className="shrink-0 text-sm font-bold">
                            {formatPrice(unitPrice * line.quantity)}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            aria-label={`Smanji količinu: ${line.item.name}`}
                            onClick={() => updateQuantity(line.key, -1)}
                            className="h-8 w-8 rounded-full"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </Button>
                          <span className="w-6 text-center text-sm font-semibold">
                            {line.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            aria-label={`Povećaj količinu: ${line.item.name}`}
                            onClick={() => updateQuantity(line.key, 1)}
                            className="h-8 w-8 rounded-full"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-6 border-t border-border pt-5">
                <Label className="mb-3 block text-sm font-bold">Način preuzimanja</Label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={orderMode === "pickup"}
                    onClick={() => setOrderMode("pickup")}
                    className={cn(
                      "flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border px-2 text-sm font-semibold",
                      orderMode === "pickup"
                        ? "border-primary bg-secondary text-secondary-foreground"
                        : "border-border bg-background text-muted-foreground",
                    )}
                  >
                    <Store className="h-5 w-5" /> Pokupi
                  </button>
                  <button
                    type="button"
                    disabled={!restaurant.delivery}
                    aria-pressed={orderMode === "delivery"}
                    onClick={() => setOrderMode("delivery")}
                    className={cn(
                      "flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border px-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45",
                      orderMode === "delivery"
                        ? "border-primary bg-secondary text-secondary-foreground"
                        : "border-border bg-background text-muted-foreground",
                    )}
                  >
                    <Bike className="h-5 w-5" /> Dostava
                  </button>
                </div>
                {!restaurant.delivery ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Ovaj restoran trenutno nudi samo preuzimanje.
                  </p>
                ) : null}

                <div className="mt-5">
                  <Label htmlFor="pickup-time" className="mb-2 block text-sm font-bold">
                    {orderMode === "pickup" ? "Vrijeme preuzimanja" : "Vrijeme dostave"}
                  </Label>
                  <Select value={pickupTime} onValueChange={setPickupTime}>
                    <SelectTrigger id="pickup-time" className="h-11 rounded-xl bg-background">
                      <SelectValue>{pickupTimeLabels[pickupTime] ?? "Što prije"}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="what">Što prije</SelectItem>
                      <SelectItem value="18:30">Danas u 18:30</SelectItem>
                      <SelectItem value="19:00">Danas u 19:00</SelectItem>
                      <SelectItem value="19:30">Danas u 19:30</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {orderMode === "delivery" ? (
                  <div className="mt-4">
                    <Label htmlFor="delivery-address" className="mb-2 block text-sm font-bold">
                      Adresa dostave
                    </Label>
                    <Input
                      id="delivery-address"
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                      placeholder="Ulica, kućni broj, kat"
                      className="h-11 rounded-xl bg-background"
                    />
                  </div>
                ) : null}

                <div className="mt-5 space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Međuzbroj</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Dostava</span>
                    <span>{deliveryFee > 0 ? formatPrice(deliveryFee) : "Besplatno"}</span>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-bold">
                    <span>Ukupno</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>
                <div className="mt-4 flex gap-2 rounded-2xl bg-muted p-3 text-xs text-muted-foreground">
                  <CreditCard className="h-4 w-4 shrink-0" />
                  <span>Stvarno plaćanje nije uključeno u probnu verziju.</span>
                </div>
                <Button
                  onClick={confirmOrder}
                  disabled={cart.length === 0}
                  className="mt-4 h-12 w-full rounded-2xl text-base"
                >
                  Potvrdi probnu narudžbu
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Dialog open={selectedItem !== null} onOpenChange={(open) => !open && setSelectedItem(null)}>
        {selectedItem ? (
          <DialogContent className="max-w-md rounded-3xl p-5 sm:p-6">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">{selectedItem.name}</DialogTitle>
              <DialogDescription>{selectedItem.description}</DialogDescription>
            </DialogHeader>
            {selectedItem.addons.length > 0 ? (
              <div>
                <p className="mb-3 text-sm font-bold">Dodaci</p>
                <div className="space-y-2">
                  {selectedItem.addons.map((addon) => {
                    const selected = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleAddon(addon.id)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm",
                          selected ? "border-primary bg-secondary" : "border-border bg-background",
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={cn(
                              "flex h-5 w-5 items-center justify-center rounded-md border",
                              selected
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border",
                            )}
                          >
                            {selected ? <Check className="h-3.5 w-3.5" /> : null}
                          </span>
                          {addon.name}
                        </span>
                        <span className="font-semibold">+{formatPrice(addon.price)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">Količina</p>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Smanji količinu"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  className="rounded-full"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-5 text-center font-bold">{quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Povećaj količinu"
                  onClick={() => setQuantity((current) => current + 1)}
                  className="rounded-full"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <Button onClick={addToCart} className="h-12 w-full rounded-2xl">
              Dodaj za{" "}
              {formatPrice(
                quantity *
                  (selectedItem.price +
                    selectedItem.addons
                      .filter((addon) => selectedAddons.includes(addon.id))
                      .reduce((sum, addon) => sum + addon.price, 0)),
              )}
            </Button>
          </DialogContent>
        ) : null}
      </Dialog>

      <Dialog open={confirmed} onOpenChange={setConfirmed}>
        <DialogContent className="max-w-md rounded-3xl p-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success text-success-foreground">
            <Check className="h-8 w-8" />
          </div>
          <DialogHeader className="text-center sm:text-center">
            <DialogTitle className="font-display text-3xl">Narudžba je primljena!</DialogTitle>
            <DialogDescription>
              Ovo je probna narudžba. Kod preuzimanja spreman je za tvoj sljedeći posjet.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-3xl bg-secondary p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-secondary-foreground">
              Kod za preuzimanje
            </p>
            <p className="mt-1 font-display text-4xl font-bold tracking-wide text-secondary-foreground">
              PK-2481
            </p>
            <p className="mt-2 text-sm text-secondary-foreground/80">{restaurant.name}</p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
            <div className="rounded-2xl bg-success/10 p-3 text-success">Primljeno</div>
            <div className="rounded-2xl bg-muted p-3 text-muted-foreground">Priprema se</div>
            <div className="rounded-2xl bg-muted p-3 text-muted-foreground">Spremno</div>
          </div>
          <Button asChild className="h-12 w-full rounded-2xl">
            <Link to="/narudzbe">Prati narudžbu</Link>
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
