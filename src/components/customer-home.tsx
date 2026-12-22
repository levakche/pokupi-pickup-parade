import { useState } from "react";
import { Link, getRouteApi, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { findAddress } from "@/lib/location.functions";
import { cityFromGuestAddress } from "@/lib/location";
import { foodPages } from "@/lib/food-categories";

import { ArrowRight, MapPin, Search } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { CustomerAddressHeader } from "@/components/customer-address-header";
import { DraggableCategory } from "@/components/draggable-category";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useCustomerSession } from "@/hooks/use-customer-session";
import burger from "@/assets/pokupi-burger.png.asset.json";
import pizza from "@/assets/pokupi-pizza.png.asset.json";
import sushi from "@/assets/pokupi-sushi.png.asset.json";
import salad from "@/assets/pokupi-salad.png.asset.json";
import pokupiMark from "@/assets/pokupi-bag-logo.png.asset.json";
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
  const { city = "", address: savedAddress = "" } = getRouteApi("/").useSearch();
  const navigate = useNavigate({ from: "/" });
  const [address, setAddress] = useState(savedAddress);
  const selectedAddress = savedAddress;
  const [addressOpen, setAddressOpen] = useState(false);
  const [guestError, setGuestError] = useState("");
  const queryClient = useQueryClient();
  const lookupAddress = useServerFn(findAddress);
  const location = useMutation({
    onSuccess: (choices) => {
      if (choices.length === 1 && choices[0]) {
        chooseCity(choices[0].city, choices[0].address);
        setAddress(choices[0].address);
        setAddressOpen(false);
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
  function chooseCity(value: string, chosenAddress: string) {
    void navigate({ to: "/", search: (prev) => ({ ...prev, city: value, address: chosenAddress }) });
  }
  const [activeCategory, setActiveCategory] = useState("Sve");

  function showRestaurants(category = activeCategory) {
    setActiveCategory(category);
    const slug = foodPages.find((food) => food.label === category)?.slug ?? "sve";
    void navigate({ to: "/kategorija/$category", params: { category: slug }, search: { city, address: savedAddress } });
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
          {!isSignedIn && <header className="mx-auto flex max-w-5xl items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
            <BrandLogo className="discovery-logo" uploadedMark />
            <Link
              to="/auth"
              className="rounded-full border border-primary-foreground/40 px-5 py-2.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground"
            >
              Prijava
            </Link>
          </header>}
          <div className="mx-auto max-w-3xl px-5 pb-16 pt-5 sm:px-8 sm:pb-24 sm:pt-8">
            <div className="mx-auto max-w-md">
              {isSignedIn ? (
                <CustomerAddressHeader address={selectedAddress} open={addressOpen} onOpenChange={setAddressOpen}>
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
                              chooseCity(choice.city, choice.address);
                              setAddress(choice.address);
                              setAddressOpen(false);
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
                </CustomerAddressHeader>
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
                      chooseCity(enteredCity, address.trim());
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
              {city && !isSignedIn && (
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
              className="discovery-categories mx-auto mt-6 sm:mt-8"
            >
              <img
                src={pokupiMark.url}
                alt="Pokupi"
                width={365}
                height={485}
                className="discovery-center-logo"
              />
              {foodCategories.map((food, index) => (
                <DraggableCategory
                  key={food.category}
                  selected={activeCategory === food.category}
                  onSelect={() => {
                    showRestaurants(food.category);
                  }}
                >
                  <span className="discovery-circle relative block aspect-square w-full rounded-full border-2 border-primary/20 bg-card ring-4 ring-primary-foreground/15">
                    <img
                      src={food.image}
                      alt=""
                      width={512}
                      height={512}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      className="absolute inset-0 size-full object-contain p-4 sm:p-5"
                    />
                  </span>
                  <span className="mt-3 text-xs font-semibold text-primary-foreground sm:text-sm">
                    {food.label}
                  </span>
                </DraggableCategory>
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
                aria-pressed={activeCategory === food.category}
                onClick={() => {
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
        </section>
      </main>
    </div>
  );
}
