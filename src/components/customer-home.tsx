import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bike,
  Clock3,
  Coffee,
  Croissant,
  MapPin,
  Pizza,
  Salad,
  Search,
  Sandwich,
  Soup,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

import { CustomerBottomNav, CustomerHeader } from "@/components/customer-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categories, formatPrice, restaurants } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import { useCustomerSession } from "@/hooks/use-customer-session";

const categoryIcons: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  pizza: Pizza,
  burger: Sandwich,
  coffee: Coffee,
  croissant: Croissant,
  asian: Soup,
  salad: Salad,
};

export function CustomerHome() {
  const isSignedIn = useCustomerSession();
  const [city, setCity] = useState("Zagreb");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Sve");

  const filteredRestaurants = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("hr");
    return restaurants.filter((restaurant) => {
      const matchesCategory =
        activeCategory === "Sve" || restaurant.categories.includes(activeCategory);
      const searchable = [
        restaurant.name,
        restaurant.cuisine,
        ...restaurant.menu.map((item) => item.name),
      ]
        .join(" ")
        .toLocaleLowerCase("hr");
      return matchesCategory && (!query || searchable.includes(query));
    });
  }, [activeCategory, search]);

  return (
    <div className={cn("min-h-screen md:pb-0", isSignedIn && "pb-24")}>
      <CustomerHeader city={city} onCityChange={setCity} />
      <main className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <section className="relative overflow-hidden py-8 sm:py-14">
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
              Lokalno. Svježe. Bez čekanja.
            </p>
            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-[-0.045em] sm:text-6xl">
              Dobro ti je.
              <br />
              <span className="text-primary">Pokupi.</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              Naruči unaprijed iz omiljenog restorana i preuzmi kad tebi odgovara.
            </p>
          </div>
          <div className="mt-7 flex max-w-2xl items-center gap-3 rounded-xl border border-border bg-card p-2">
            <Search aria-hidden="true" className="ml-3 h-5 w-5 shrink-0 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Traži restoran ili jelo"
              aria-label="Traži restoran ili jelo"
              suppressHydrationWarning
              className="h-11 border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0"
            />
            {search ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSearch("")}
                className="rounded-xl"
              >
                Očisti
              </Button>
            ) : null}
          </div>
        </section>

        <section aria-labelledby="categories-title" className="mb-9">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="categories-title" className="text-lg font-bold">
              Na što imaš volju?
            </h2>
            <span className="text-xs font-medium text-muted-foreground">{city}</span>
          </div>
          <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
            {categories.map((category) => {
              const Icon = categoryIcons[category.icon] ?? Sparkles;
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveCategory(category.id)}
                  className="group flex w-[4.5rem] shrink-0 flex-col items-center gap-2 sm:w-auto sm:min-w-[5rem]"
                >
                  <span
                    className={cn(
                      "flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors",
                      isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground group-hover:border-primary/50",
                    )}
                  >
                    <Icon className="h-6 w-6" strokeWidth={1.8} />
                  </span>
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      isActive ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {category.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="restaurants-title">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Probni podaci · {city}
              </p>
              <h2 id="restaurants-title" className="font-display text-2xl font-bold">
                Restorani u blizini
              </h2>
            </div>
            <span className="shrink-0 text-sm text-muted-foreground">
              {filteredRestaurants.length}{" "}
              {filteredRestaurants.length === 1 ? "restoran" : "restorana"}
            </span>
          </div>

          {filteredRestaurants.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRestaurants.map((restaurant, index) => (
                <Link
                  key={restaurant.id}
                  to="/restoran/$restaurantId"
                  params={{ restaurantId: restaurant.id }}
                  className="group overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    <img
                      src={restaurant.image}
                      alt={`${restaurant.name} — ${restaurant.cuisine}`}
                      loading={index === 0 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span
                      className={cn(
                        "absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm",
                        restaurant.open
                          ? "bg-success text-success-foreground"
                          : "bg-card text-muted-foreground",
                      )}
                    >
                      {restaurant.open ? "Otvoreno" : "Zatvoreno"}
                    </span>
                    <span className="absolute bottom-3 right-3 rounded-full bg-card/95 px-3 py-1.5 text-xs font-semibold text-foreground">
                      {restaurant.prepTime}
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-lg font-bold">{restaurant.name}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">{restaurant.cuisine}</p>
                      </div>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" /> {restaurant.distance}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 className="h-3.5 w-3.5" /> {restaurant.prepTime}
                      </span>
                      {restaurant.delivery ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Bike className="h-3.5 w-3.5" /> Dostava{" "}
                          {formatPrice(restaurant.deliveryFee)}
                        </span>
                      ) : (
                        <span>Samo preuzimanje</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <Search className="mx-auto h-8 w-8 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-bold">Nema takvih rezultata</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                Pokušaj s drugim imenom restorana ili jelom, ili odaberi drugu kategoriju.
              </p>
              <Button
                className="mt-5 rounded-full"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("Sve");
                }}
              >
                Pokaži sve restorane
              </Button>
            </div>
          )}
        </section>
      </main>
      <CustomerBottomNav active="home" />
    </div>
  );
}
