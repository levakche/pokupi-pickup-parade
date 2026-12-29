import { useMerchantOffer } from "@/hooks/use-merchant-offer";
import { useFrozenRestaurants } from "@/hooks/use-frozen-restaurants";
import { useEffect, useState } from "react";
import { Link, getRouteApi, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getSavedAddress } from "@/lib/location.functions";
import { CustomerAddressPicker } from "@/components/customer-address-picker";
import { AddressEntry } from "@/components/address-entry";
import { useCustomerPreferences } from "@/components/customer-preferences";
import { foodPages } from "@/lib/food-categories";
import { restaurants } from "@/lib/demo-data";
import { addressOutsideOffer } from "@/lib/home-availability";
import { supabase } from "@/integrations/supabase/client";

import { ArrowRight, MapPin, Store, Clock3 } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { CustomerAddressHeader } from "@/components/customer-address-header";
import { CustomerBottomNav } from "@/components/customer-shell";
import { DraggableCategory } from "@/components/draggable-category";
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
  { category: "Kava", label: "Kava", image: coffee.url },
];
const suggestions = [
  { category: "Pizza", label: "Pizza", image: pizza.url },
  { category: "Burgeri", label: "Burgeri", image: burger.url },
  { category: "Kava", label: "Kava", image: coffee.url },
  { category: "Pekara", label: "Doručak", image: croissant.url },
];

export function CustomerHome() {
  const { t } = useCustomerPreferences();
  const isSignedIn = useCustomerSession();
  const { city = "", address: savedAddress = "" } = getRouteApi("/").useSearch();
  const navigate = useNavigate({ from: "/" });
  const selectedAddress = savedAddress;
  const [addressOpen, setAddressOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(false);
  const offer = useMerchantOffer();
  const frozen = useFrozenRestaurants();
  const outsideOffer = addressOutsideOffer(offer.rows.filter(r=>!frozen.includes(r.id)), city, addressOpen || editingAddress);
  const demand = useQuery({
    queryKey: ["city-high-demand", city],
    enabled: !!city.trim() && !outsideOffer && !addressOpen && !editingAddress,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("city_high_demand", { p_city: city });
      if (error) throw new Error("Upozorenje o potražnji nije dostupno.");
      return data;
    },
    staleTime: 30_000,
    refetchInterval: 60_000,
    retry: false,
  });
  const readSaved = useServerFn(getSavedAddress);
  const saved = useQuery({ queryKey: ["saved-address"], queryFn: () => readSaved(), enabled: isSignedIn, retry: false, staleTime: Infinity });
  useEffect(() => {
    if (!savedAddress && !city && saved.data?.saved_address && saved.data.saved_city) {
      void navigate({ to: "/", search: { city: saved.data.saved_city, address: saved.data.saved_address }, replace: true });
    }
  }, [saved.data, savedAddress, city, navigate]);
  function chooseCity(value: string, chosenAddress: string) {
    setEditingAddress(false);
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
                  <CustomerAddressPicker address={savedAddress} onSave={(value, chosenAddress) => { chooseCity(value, chosenAddress); setAddressOpen(false); }} />
                </CustomerAddressHeader>
              ) : (
                <AddressEntry signedIn={false} initialAddress={savedAddress} onSave={chooseCity} onEditingChange={setEditingAddress} />
              )}
              {isSignedIn && saved.error && <p role="alert" className="mt-2 text-xs">{t("Spremljenu adresu nije moguće učitati. Unesi je ponovno.")}</p>}
              {city && !isSignedIn && (
                <p className="mt-3 text-center text-xs">
                  Ponuda za grad: <strong>{city}</strong> · Preuzimanje
                </p>
              )}
            </div>
            {outsideOffer ? <section role="status" className="flex min-h-[58dvh] flex-col items-center justify-center px-2 py-16 text-center">
              <div aria-hidden="true" className="relative mb-8 flex size-32 items-center justify-center rounded-full bg-primary-foreground/15">
                <Store className="size-16" strokeWidth={1.5} />
                <MapPin className="absolute bottom-3 right-3 size-10 rounded-full bg-primary p-1" />
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t("Izvan područja ponude")}</h1>
              <p className="mt-4 max-w-sm text-base leading-7 text-primary-foreground/85">{t("Na ovoj adresi još nema dostupnih restorana.")}</p>
              <p className="mt-2 text-sm text-primary-foreground/85">{t("Unesi drugu adresu za novu ponudu.")}</p>
            </section> : <>
            {demand.data === true && !demand.error && !addressOpen && !editingAddress && <div role="status" className="mt-5 flex items-start gap-3 rounded-2xl border border-primary-foreground/30 bg-primary-foreground/15 p-4 text-sm leading-6">
              <Clock3 aria-hidden="true" className="mt-1 size-5 shrink-0" />
              <p>{t("Trenutno je velika potražnja, očekuje se malo dulje čekanje.")}</p>
            </div>}
            <h1 className="mt-6 text-center text-xl font-extrabold tracking-tight sm:text-3xl">
              {t("Što ti se danas jede?")}
            </h1>
            <div
              id="kategorije"
              aria-label={t("Kategorije hrane")}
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
                    {t(food.label)}
                  </span>
                </DraggableCategory>
              ))}
            </div>
            </>}
          </div>
          {!outsideOffer && <div aria-hidden="true" className="discovery-wave" />}
        </section>
        {!outsideOffer && <section
          id="kolekcije"
          className="mx-auto max-w-5xl px-5 pb-8 pt-5 sm:px-8 sm:pb-12 sm:pt-7"
          aria-labelledby="suggestions-title"
        >
          <h2 id="suggestions-title" className="text-xl font-extrabold tracking-tight sm:text-3xl">
            {t("Nešto baš za tebe")}
          </h2>
          <div className="mt-5 grid grid-cols-4 gap-3 sm:mt-7 sm:gap-6">
            {suggestions.map((food) => (
              <button
                type="button"
                key={t(food.label)}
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
                  {t(food.label)}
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
                {t("Dobar obrok. Bez čekanja.")}
              </span>
              <span className="mt-2 block text-xs leading-5 text-muted-foreground sm:text-sm">
                {t("Naruči unaprijed i pokupi kad ti odgovara.")}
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
        </section>}
      </main>
      <CustomerBottomNav active="home" />
    </div>
  );
}
