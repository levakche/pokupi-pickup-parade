import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, Clock3, MapPin, Search } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { CustomerBottomNav, CustomerHeader } from "@/components/customer-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categories, formatPrice, restaurants } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import { useCustomerSession } from "@/hooks/use-customer-session";
import tableImage from "@/assets/pokupi-stol.jpg.asset.json";

const collections = [
  {
    category: "Pizza",
    title: "Večer miriše na pizzu.",
    description: "Dugo dizano tijesto. Kratko čekanje.",
    image: "/images/pizza-mondo.jpg",
  },
  {
    category: "Zdravo",
    title: "Nešto lagano za danas.",
    description: "Povrće, boje i svježe kombinacije.",
    image: "/images/zdrava-zdjelica.jpg",
  },
  {
    category: "Pekara",
    title: "Jutro, bez žurbe.",
    description: "Kroasan i kava za dobar početak.",
    image: "/images/pekara-mlinar.jpg",
  },
];

export function CustomerHome() {
  const isSignedIn = useCustomerSession();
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

  function showRestaurants(category = activeCategory) {
    setActiveCategory(category);
    document.getElementById("restorani")?.scrollIntoView({ block: "start" });
  }

  return (
    <div className={cn("pokupi-editorial min-h-screen md:pb-0", isSignedIn && "pb-24")}>
      <CustomerHeader editorial />
      <main>
        <section id="istrazi" className="mx-auto max-w-7xl px-5 pt-8 sm:px-8 sm:pt-12">
          <div className="mb-5 flex items-center justify-between border-b border-border pb-3 text-[10px] font-semibold uppercase tracking-[0.18em] sm:text-xs">
            <span>Za dobar zalogaj, svaki dan.</span>
            <span className="text-muted-foreground">Zagreb · probno izdanje</span>
          </div>
          <div className="grid gap-7 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14">
            <div className="py-3 lg:py-8">
              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Otkrij. Naruči. Pokupi.
              </p>
              <h1 className="max-w-xl text-[2.65rem] font-semibold leading-[1.08] tracking-[-0.055em] sm:text-6xl lg:text-[4.35rem]">
                Pronađi svoje novo <span className="text-primary">omiljeno mjesto.</span>
              </h1>
              <p className="mt-6 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
                Od prve jutarnje kave do pizze za kraj dana. Istraži lokalne restorane, odaberi što
                ti se jede i pokupi bez čekanja.
              </p>
              <Link
                to="/"
                hash="restorani"
                className="mt-7 inline-flex min-h-11 items-center gap-3 border-b border-primary text-sm font-semibold text-primary"
              >
                Istraži ponudu <ArrowDown className="size-4" />
              </Link>
            </div>
            <figure className="relative overflow-hidden rounded-sm bg-muted">
              <img
                src={tableImage.url}
                alt="Ravioli s rajčicama i bosiljkom na sunčanom stolu"
                width={1472}
                height={1104}
                fetchPriority="high"
                className="aspect-[4/3] w-full object-cover lg:aspect-[1.12]"
              />
              <figcaption className="absolute bottom-0 left-0 bg-card px-4 py-3 text-[10px] uppercase tracking-[0.14em]">
                Inspiracija za tvoj sljedeći zalogaj
              </figcaption>
            </figure>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              showRestaurants();
            }}
            className="mt-8 grid gap-2 border border-border bg-card p-3 sm:grid-cols-[160px_1fr_auto] sm:items-center sm:gap-5 sm:p-4"
          >
            <div className="flex items-center gap-3 border-b border-border px-2 pb-3 sm:border-b-0 sm:border-r sm:pb-0">
              <MapPin className="size-5 shrink-0 text-primary" />
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Lokacija ponude
                </span>
                <span className="text-sm font-semibold">Zagreb</span>
              </div>
            </div>
            <div className="flex min-w-0 items-center gap-3 px-2">
              <Search className="size-5 shrink-0 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Restoran, kuhinja ili omiljeno jelo"
                aria-label="Traži restoran ili jelo"
                suppressHydrationWarning
                className="h-12 min-w-0 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-ring"
              />
            </div>
            <Button type="submit" className="h-12 rounded-sm px-6">
              Pretraži restorane <ArrowRight className="size-4" />
            </Button>
          </form>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>Na brzinu:</span>
            {["Pizza", "Burgeri", "Azijska", "Kava"].map((category) => (
              <button
                type="button"
                key={category}
                onClick={() => {
                  setSearch("");
                  showRestaurants(category);
                }}
                className="min-h-9 underline decoration-border underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
              >
                {category}
              </button>
            ))}
          </div>
        </section>

        <section
          id="kategorije"
          aria-labelledby="categories-title"
          className="mx-auto max-w-7xl scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16"
        >
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                01 / Po tvom ukusu
              </p>
              <h2
                id="categories-title"
                className="text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Što ti se danas jede?
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5 sm:gap-5">
            {restaurants.map((restaurant) => {
              const category = restaurant.categories[0] ?? "Sve";
              return (
                <button
                  key={restaurant.id}
                  type="button"
                  aria-pressed={activeCategory === category}
                  onClick={() => {
                    setSearch("");
                    showRestaurants(category);
                  }}
                  className="group text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  <img
                    src={restaurant.image}
                    alt=""
                    width={400}
                    height={400}
                    loading="lazy"
                    className="aspect-square w-full rounded-sm object-cover"
                  />
                  <span className="mt-3 flex min-h-8 items-center justify-between gap-2 text-sm font-semibold group-hover:text-primary">
                    {category === "Zdravo" ? "Svježe i zeleno" : category}
                    <ArrowRight className="size-4" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section
          id="restorani"
          aria-labelledby="restaurants-title"
          className="scroll-mt-24 border-y border-border bg-card"
        >
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  02 / Lokalna ponuda · probni podaci
                </p>
                <h2
                  id="restaurants-title"
                  className="text-2xl font-semibold tracking-tight sm:text-3xl"
                >
                  Tvoj sljedeći dobar obrok.
                </h2>
              </div>
              <span role="status" className="text-xs text-muted-foreground">
                {filteredRestaurants.length}{" "}
                {filteredRestaurants.length === 1 ? "restoran" : "restorana"}
              </span>
            </div>
            <div className="mb-8 flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={activeCategory === category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={cn(
                    "min-h-10 border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    activeCategory === category.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary",
                  )}
                >
                  {category.label}
                </button>
              ))}
              {search && (
                <Button variant="ghost" onClick={() => setSearch("")}>
                  Očisti
                </Button>
              )}
            </div>
            {filteredRestaurants.length ? (
              <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {filteredRestaurants.map((restaurant) => (
                  <Link
                    key={restaurant.id}
                    to="/restoran/$restaurantId"
                    params={{ restaurantId: restaurant.id }}
                    className="group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                  >
                    <div className="relative">
                      <img
                        src={restaurant.image}
                        alt={`${restaurant.name} — ${restaurant.cuisine}`}
                        width={600}
                        height={450}
                        loading="lazy"
                        className="aspect-[4/3] w-full rounded-sm object-cover"
                      />
                      <span className="absolute left-3 top-3 bg-card px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider">
                        {restaurant.open ? "Otvoreno" : "Zatvoreno"}
                      </span>
                    </div>
                    <div className="mt-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                          {restaurant.cuisine}
                        </p>
                        <h3 className="mt-1 text-lg font-semibold tracking-tight group-hover:text-primary">
                          {restaurant.name}
                        </h3>
                      </div>
                      <ArrowRight className="mt-4 size-5 shrink-0 text-primary" />
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">{restaurant.address}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 className="size-3.5" />
                        {restaurant.prepTime}
                      </span>
                      <span>
                        {restaurant.delivery
                          ? `Dostava ${formatPrice(restaurant.deliveryFee)}`
                          : "Samo preuzimanje"}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="border-y border-border py-12 text-center">
                <h3 className="text-lg font-semibold">Nema takvih rezultata</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Pokušaj s drugim restoranom, jelom ili kategorijom.
                </p>
                <Button
                  className="mt-5 rounded-sm"
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("Sve");
                  }}
                >
                  Pokaži sve restorane
                </Button>
              </div>
            )}
          </div>
        </section>

        <section
          id="kolekcije"
          aria-labelledby="collections-title"
          className="mx-auto max-w-7xl scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16"
        >
          <div className="mb-7 grid gap-3 sm:grid-cols-2 sm:items-end">
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                03 / Malo inspiracije
              </p>
              <h2
                id="collections-title"
                className="text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Za svaki dio dana.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-muted-foreground sm:justify-self-end">
              Ne znaš odakle krenuti? Kreni od onoga što ti zvuči dobro.
            </p>
          </div>
          <div className="grid gap-7 sm:grid-cols-3">
            {collections.map((collection) => (
              <button
                type="button"
                key={collection.category}
                onClick={() => {
                  setSearch("");
                  showRestaurants(collection.category);
                }}
                className="group text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <img
                  src={collection.image}
                  alt=""
                  width={600}
                  height={400}
                  loading="lazy"
                  className="aspect-[3/2] w-full rounded-sm object-cover"
                />
                <h3 className="mt-4 text-xl font-semibold tracking-tight group-hover:text-primary">
                  {collection.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{collection.description}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-primary">
                  Istraži ponudu <ArrowRight className="size-4" />
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="bg-primary text-primary-foreground">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_2fr] lg:py-14">
            <h2 className="max-w-xs text-3xl font-semibold tracking-tight">
              Dobra hrana.
              <br />
              Manje čekanja.
            </h2>
            <div className="grid gap-6 sm:grid-cols-3">
              {[
                { title: "Odaberi", text: "Istraži restorane i pronađi ono što ti se jede." },
                { title: "Naruči", text: "Složi svoj obrok i odaberi vrijeme preuzimanja." },
                { title: "Pokupi", text: "Preuzmi narudžbu u restoranu. Nastavi svoj dan." },
              ].map((step, index) => (
                <div key={step.title}>
                  <span className="text-xs opacity-70">0{index + 1}</span>
                  <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 opacity-85">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="mx-auto max-w-7xl px-5 py-9 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-7">
          <div>
            <BrandLogo />
            <p className="mt-3 text-xs text-muted-foreground">Lokalni okusi. Tvoj ritam.</p>
          </div>
          <nav aria-label="Podnožje" className="flex flex-wrap gap-6 text-xs font-medium">
            <Link to="/" hash="restorani">
              Restorani
            </Link>
            <Link to="/" hash="kategorije">
              Kategorije
            </Link>
            <Link to="/" hash="kolekcije">
              Kolekcije
            </Link>
          </nav>
        </div>
        <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-border pt-5 text-[10px] text-muted-foreground">
          <span>© {new Date().getFullYear()} Pokupi</span>
          <span>Probno izdanje · restorani i ponuda služe za demonstraciju.</span>
        </div>
      </footer>
      <CustomerBottomNav active="home" />
    </div>
  );
}
