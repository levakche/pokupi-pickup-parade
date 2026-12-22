import { useMemo, useState } from "react";
import { Link, getRouteApi, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { findAddress } from "@/lib/location.functions";
import { cityFromGuestAddress, restaurantMatchesCity } from "@/lib/location";

import { ArrowRight, Clock3, MapPin, Search } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { CustomerBottomNav } from "@/components/customer-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categories, formatPrice, restaurants } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import { useCustomerSession } from "@/hooks/use-customer-session";
import burger from "@/assets/pokupi-burger.png.asset.json";
import pizza from "@/assets/pokupi-pizza.png.asset.json";
import sushi from "@/assets/pokupi-sushi.png.asset.json";
import salad from "@/assets/pokupi-salad.png.asset.json";
import croissant from "@/assets/pokupi-croissant.png.asset.json";
import coffee from "@/assets/pokupi-coffee.png.asset.json";

const foodCategories = [
  { category: "Burgeri", label: "Burgeri", image: burger.url },
  { category: "Pizza", label: "Pizza", image: pizza.url },
  { category: "Azijska", label: "Azijska", image: sushi.url },
  { category: "Zdravo", label: "Zdravo", image: salad.url },
  { category: "Pekara", label: "Pekara", image: croissant.url },
];
const suggestions = [
  { category: "Pizza", label: "Pizza", image: pizza.url },
  { category: "Burgeri", label: "Burgeri", image: burger.url },
  { category: "Kava", label: "Kava", image: coffee.url },
  { category: "Pekara", label: "Doručak", image: croissant.url },
];

export function CustomerHome() {
  const isSignedIn = useCustomerSession();
  const { city = "" } = getRouteApi("/").useSearch();
  const navigate = useNavigate({ from: "/" });
  const [address, setAddress] = useState("");
  const [guestError, setGuestError] = useState("");
  const queryClient = useQueryClient();
  const lookupAddress = useServerFn(findAddress);
  const location = useMutation({
    onSuccess: (choices) => {
      if (choices.length === 1 && choices[0]) {
        chooseCity(choices[0].city);
        setAddress(choices[0].address);
      }
    },
    mutationFn: (value: string) =>
      queryClient.fetchQuery({
        queryKey: ["address-city", value],
        queryFn: () => lookupAddress({ data: { address: value } }),
        staleTime: 5 * 60 * 1000,
        gcTime: 5 * 60 * 1000,
        retry: false,
      }),
  });
  function chooseCity(value: string) {
    void navigate({ to: "/", search: (prev) => ({ ...prev, city: value }) });
  }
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
      return (
        restaurantMatchesCity(restaurant.address, city) &&
        matchesCategory &&
        (!query || searchable.includes(query))
      );
    });
  }, [activeCategory, search, city]);

  function showRestaurants(category = activeCategory) {
    setActiveCategory(category);
    document.getElementById("restorani")?.scrollIntoView({ block: "start" });
  }

  return (
    <div
      className={cn("pokupi-discovery min-h-screen bg-background md:pb-0", isSignedIn && "pb-24")}
    >
      <main>
        <section
          id="istrazi"
          className="discovery-top relative overflow-hidden bg-primary text-primary-foreground"
        >
          <header className="mx-auto flex max-w-5xl items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
            <BrandLogo className="discovery-logo" uploadedMark />
            <Link
              to={isSignedIn ? "/profil" : "/auth"}
              className="rounded-full border border-primary-foreground/40 px-5 py-2.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground"
            >
              {isSignedIn ? "Profil" : "Prijava"}
            </Link>
          </header>
          <div className="mx-auto max-w-3xl px-5 pb-16 pt-5 sm:px-8 sm:pb-24 sm:pt-8">
            <div className="mx-auto max-w-md">
              {isSignedIn ? (
                <>
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      if (!location.isPending) location.mutate(address.trim());
                    }}
                    className="flex items-center gap-2 rounded-2xl bg-card p-2 text-card-foreground"
                  >
                    <MapPin className="ml-2 size-5 shrink-0 text-primary" />
                    <Input
                      aria-label="Ulica, kućni broj i grad"
                      placeholder="Ulica, kućni broj i grad"
                      value={address}
                      onChange={(event) => {
                        setAddress(event.target.value);
                        location.reset();
                      }}
                      required
                      minLength={4}
                      maxLength={180}
                      disabled={location.isPending}
                      className="min-w-0 border-0 bg-transparent px-1 shadow-none"
                    />
                    <Button
                      type="submit"
                      disabled={location.isPending}
                      size="icon"
                      aria-label="Pronađi adresu"
                      className="shrink-0 rounded-xl"
                    >
                      <Search className="size-4" />
                    </Button>
                  </form>
                  <p className="mt-2 text-center text-[10px] opacity-80">
                    Pretragu adrese omogućuje Google Maps
                  </p>
                  {location.isPending && (
                    <p role="status" className="mt-2 text-center text-xs">
                      Tražim adresu…
                    </p>
                  )}
                  {location.error && (
                    <p role="alert" className="mt-2 text-xs">
                      {location.error.message}
                    </p>
                  )}
                  {location.data && (
                    <div className="mt-3 rounded-xl bg-card p-2 text-card-foreground">
                      {location.data.length ? (
                        location.data.map((choice) => (
                          <button
                            type="button"
                            key={choice.id}
                            onClick={() => {
                              chooseCity(choice.city);
                              setAddress(choice.address);
                              location.reset();
                            }}
                            className="block min-h-11 w-full rounded-lg px-3 py-2 text-left text-xs hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            {choice.address}
                          </button>
                        ))
                      ) : (
                        <p role="status" className="p-2 text-xs">
                          Adresa nije pronađena. Dodaj naziv grada i kućni broj.
                        </p>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-2">
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      const enteredCity = cityFromGuestAddress(address);
                      if (!enteredCity) {
                        setGuestError("Upiši ulicu, kućni broj i grad, npr. Ilica 13, Zagreb.");
                        return;
                      }
                      setGuestError("");
                      chooseCity(enteredCity);
                    }}
                    className="flex items-center gap-2 rounded-2xl bg-card p-2 text-card-foreground"
                  >
                    <MapPin className="ml-2 size-5 shrink-0 text-primary" />
                    <Input
                      aria-label="Ulica, kućni broj i grad"
                      placeholder="Npr. Ilica 13, Zagreb"
                      value={address}
                      onChange={(event) => {
                        setAddress(event.target.value);
                        setGuestError("");
                      }}
                      required
                      maxLength={180}
                      className="min-w-0 border-0 bg-transparent px-1 shadow-none"
                    />
                    <Button
                      type="submit"
                      size="icon"
                      aria-label="Prikaži ponudu za adresu"
                      className="shrink-0 rounded-xl"
                    >
                      <Search className="size-4" />
                    </Button>
                  </form>
                  {guestError && (
                    <p role="alert" className="text-xs">
                      {guestError}
                    </p>
                  )}
                  <p className="text-center text-[10px] opacity-80">
                    Gosti: ponuda prema upisanom gradu, bez Google provjere adrese.
                  </p>
                  <p className="text-center text-xs">
                    <Link to="/auth" className="underline underline-offset-4">
                      Prijavi se za Google Maps potvrdu adrese
                    </Link>
                  </p>
                </div>
              )}
              {city && (
                <p className="mt-3 text-center text-xs">
                  Ponuda za grad: <strong>{city}</strong> · Preuzimanje
                </p>
              )}
            </div>
            <h1 className="mt-6 text-center text-xl font-extrabold tracking-tight sm:text-3xl">
              Što ti se danas jede?
            </h1>
            <div
              id="kategorije"
              aria-label="Kategorije hrane"
              className="discovery-categories mx-auto mt-6 grid max-w-[280px] grid-cols-6 gap-x-3 gap-y-5 sm:mt-8 sm:gap-x-6 sm:gap-y-7"
            >
              {foodCategories.map((food, index) => (
                <button
                  key={food.category}
                  type="button"
                  onClick={() => {
                    setSearch("");
                    showRestaurants(food.category);
                  }}
                  className={cn(
                    "discovery-category relative col-span-2 flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground",
                    index === 0 && "col-start-2",
                    index === 2 && "col-start-1",
                  )}
                >
                  <span className="discovery-circle flex aspect-square w-full items-center justify-center rounded-full border-[3px] border-primary/20 bg-card p-3 ring-[7px] ring-primary-foreground/15 sm:p-3 sm:ring-[7px]">
                    <img
                      src={food.image}
                      alt=""
                      width={512}
                      height={512}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      className="size-full object-contain"
                    />
                  </span>
                  <span className="relative -mt-3 rounded-full border-2 border-primary/30 bg-card px-3 py-1 text-xs font-semibold text-card-foreground sm:-mt-3 sm:px-3 sm:text-sm">
                    {food.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div aria-hidden="true" className="discovery-wave" />
        </section>
        <section
          id="kolekcije"
          className="mx-auto max-w-5xl px-5 pb-8 pt-5 sm:px-8 sm:pb-12 sm:pt-7"
          aria-labelledby="suggestions-title"
        >
          <h2 id="suggestions-title" className="text-xl font-extrabold tracking-tight sm:text-3xl">
            Nešto baš za tebe
          </h2>
          <div className="mt-5 grid grid-cols-4 gap-3 sm:mt-7 sm:gap-6">
            {suggestions.map((food) => (
              <button
                type="button"
                key={food.label}
                onClick={() => {
                  setSearch("");
                  showRestaurants(food.category);
                }}
                className="group min-w-0 text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <span className="flex aspect-square items-center justify-center rounded-[24px] bg-secondary p-2 sm:rounded-[32px] sm:p-6">
                  <img
                    src={food.image}
                    width={512}
                    height={512}
                    alt=""
                    loading="lazy"
                    className="size-full object-contain transition-transform group-hover:scale-105"
                  />
                </span>
                <span className="mt-2 block text-xs font-medium sm:mt-3 sm:text-base">
                  {food.label}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              showRestaurants("Sve");
            }}
            className="relative mt-7 flex min-h-32 w-full items-center justify-between gap-3 overflow-hidden rounded-3xl border border-border bg-secondary px-5 py-6 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:mt-9 sm:px-8"
          >
            <span className="relative z-10 max-w-[70%]">
              <span className="block text-lg font-extrabold tracking-tight sm:text-2xl">
                Dobar obrok. Bez čekanja.
              </span>
              <span className="mt-2 block text-xs leading-5 text-muted-foreground sm:text-sm">
                Naruči unaprijed i pokupi kad ti odgovara.
              </span>
            </span>
            <span className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <ArrowRight className="size-5" />
            </span>
            <span
              aria-hidden="true"
              className="absolute -right-12 -top-8 size-52 rounded-full bg-primary/10"
            />
          </button>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              showRestaurants();
            }}
            className="mt-7 flex items-center gap-2 rounded-2xl border border-border bg-card p-2"
          >
            <Search className="ml-2 size-5 shrink-0 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Restoran ili omiljeno jelo"
              aria-label="Traži restoran ili jelo"
              suppressHydrationWarning
              className="h-11 min-w-0 border-0 bg-transparent px-1 shadow-none"
            />
            <Button
              type="submit"
              size="icon"
              aria-label="Pretraži restorane"
              className="size-11 shrink-0 rounded-xl"
            >
              <ArrowRight className="size-5" />
            </Button>
          </form>
        </section>
        <section
          id="restorani"
          aria-labelledby="restaurants-title"
          className="scroll-mt-24 border-y border-border bg-card"
        >
          <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Lokalna ponuda · probni podaci
                </p>
                <h2
                  id="restaurants-title"
                  className="text-2xl font-semibold tracking-tight sm:text-3xl"
                >
                  Restorani za tvoj sljedeći obrok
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
                        className="aspect-[4/3] w-full rounded-2xl object-cover"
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
                <h3 className="text-lg font-semibold">
                  {!city ? "Odaberi lokaciju za prikaz restorana" : "Nema takvih rezultata"}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {!city
                    ? "Unesi ulicu, kućni broj i grad u polje na vrhu."
                    : `Za ${city} nema restorana koji odgovaraju odabiru. Probna ponuda trenutačno je dostupna samo za Zagreb.`}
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
      </main>
      <footer className="mx-auto max-w-5xl px-5 py-7 text-center text-xs text-muted-foreground sm:px-8">
        Probno izdanje · restorani i ponuda služe za demonstraciju.
      </footer>
      <CustomerBottomNav active="home" />
    </div>
  );
}
