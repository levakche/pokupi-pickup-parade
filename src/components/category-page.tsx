import { useMerchantOffer } from "@/hooks/use-merchant-offer";
import { filterMerchantOffer } from "@/lib/merchant-profile";
import { MerchantOfferFilters } from "@/components/merchant-offer-filters";
import { MerchantPublicImage } from "@/components/merchant-public-image";
import { useCustomerPreferences } from "@/components/customer-preferences";
import { getRouteApi, Link } from "@tanstack/react-router";
import { ArrowLeft, MapPin, Search, Footprints, ArrowRight } from "lucide-react";
import { categoryRestaurants, foodPages } from "@/lib/food-categories";
import { restaurants, formatPrice } from "@/lib/demo-data";
import { CustomerBottomNav } from "@/components/customer-shell";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useCustomerAddress } from "@/hooks/use-customer-address";
import { DiscoverPage } from "@/components/discover-page";
import { useFrozenRestaurants } from "@/hooks/use-frozen-restaurants";

export function CategoryPage() {
  const { t, language } = useCustomerPreferences();
  const api = getRouteApi("/kategorija/$category");
  const { category } = api.useParams();
  const { q = "", open = false, sort = "name" } = api.useSearch();
  const { city, address, error: addressError, isLoading: addressLoading } = useCustomerAddress();
  const navigate = api.useNavigate();
  const title = foodPages.find((item) => item.slug === category)?.label ?? "Sva hrana";
  const displayTitle = t(title);
  const frozen = useFrozenRestaurants();
  const offer = useMerchantOffer();
  const filters = api.useSearch();
  const rows = categoryRestaurants(filterMerchantOffer(offer.rows.filter((item) => !frozen.includes(item.id)), offer.profiles, filters), title === "Sva hrana" ? "Sve" : title, city, q, open, sort);
  const dishes = rows.flatMap((restaurant) => restaurant.menu.slice(0, 2).map((item) => ({ restaurant, item })));
  if (category === "sve") return <DiscoverPage />;
  return (
    <div className="pokupi-discovery min-h-screen bg-background pb-24 text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-5 py-4">
          <Link to="/" search={{ city, address }} aria-label={t("Natrag na početnu")} className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-card"><ArrowLeft className="size-5" /></Link>
          <Link to="/" search={{ city, address }} className="flex min-h-11 min-w-0 items-center gap-2 rounded-full border border-border bg-secondary px-4 text-sm font-semibold"><MapPin className="size-4 shrink-0" /><span className="truncate">{address || (city ? `${t("Ponuda za")} ${city}` : t("Unesi adresu +"))}</span></Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl">
        {addressLoading && <p role="status" className="px-5 pt-4 text-sm text-muted-foreground">{t("Učitavam spremljenu adresu…")}</p>}
        {addressError && <p role="alert" className="px-5 pt-4 text-sm text-destructive">{t("Spremljenu adresu nije moguće učitati. Pokušaj ponovno na početnoj.")}</p>}
        <section className="px-5 pt-5">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{displayTitle}</h1>
          <div className="relative mt-5"><Search className="absolute left-4 top-3.5 size-5 text-muted-foreground" /><Input aria-label={`${t("Pretraži")}: ${displayTitle}`} placeholder={`${t("Pretraži")} ${displayTitle.toLocaleLowerCase(language)}`} value={q} onChange={(event) => { void navigate({ search: (prev) => ({ ...prev, q: event.target.value }), replace: true }); }} className="h-12 rounded-full bg-secondary pl-12" /></div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="flex h-10 items-center gap-2 rounded-full bg-secondary px-4 text-xs font-semibold"><Footprints className="size-4" />{t("Preuzimanje")}</span>
            <button type="button" aria-pressed={open} onClick={() => { void navigate({ search: (prev) => ({ ...prev, open: !open }) }); }} className={cn("h-10 rounded-full border border-border px-4 text-xs font-semibold", open ? "bg-primary text-primary-foreground" : "bg-card")}>{t("Otvoreno sada")}</button>
            <Select value={sort === "price" ? "price" : "name"} onValueChange={(value) => { void navigate({ search: (prev) => ({ ...prev, sort: value }) }); }}><SelectTrigger aria-label={t("Poredaj restorane")} className="h-10 w-40 rounded-full bg-card text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="name">{t("Po nazivu")}</SelectItem><SelectItem value="price">{t("Najniža cijena")}</SelectItem></SelectContent></Select>
          </div>
        </section>
        <MerchantOfferFilters value={filters} onChange={next=>void navigate({search:prev=>({...prev,...next})})}/>
        {offer.error && <p role="alert" className="px-5">{t("Ponudu nije moguće učitati.")}<button onClick={()=>void offer.refetch()}>{t("Pokušaj ponovno")}</button></p>}
        {!city ? <section className="mx-5 mt-8 rounded-3xl bg-secondary p-6"><h2 className="text-xl font-bold">{t("Što ima u tvojoj blizini?")}</h2><p className="mt-2 text-sm text-muted-foreground">{t("Unesi adresu da prikažemo ponudu za tvoj grad.")}</p><Link to="/" className="mt-5 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">{t("Unesi adresu +")}</Link></section> : rows.length === 0 ? <section role="status" className="px-5 py-12"><h2 className="text-xl font-bold">{t("Nema rezultata za ovaj odabir")}</h2><p className="mt-2 text-sm text-muted-foreground">{t("Pokušaj s drugom kategorijom ili ukloni filtre. Ponuda je zasad dostupna samo za Zagreb.")}</p></section> : <>
          <section className="px-5 pb-8 pt-8"><div className="flex items-center justify-between"><h2 className="text-xl font-extrabold">{title === "Sva hrana" ? t("Restorani za tebe") : `${displayTitle} ${t("u tvojoj blizini")}`}</h2><span className="text-xs text-muted-foreground">{city}</span></div><div className="mt-5 grid gap-7 sm:grid-cols-2">{rows.map((restaurant, index) => <Link key={restaurant.id} to="/restoran/$restaurantId" params={{ restaurantId: restaurant.id }} className="group block"><div className="relative overflow-hidden rounded-3xl"><MerchantPublicImage id={restaurant.id} fallback={restaurant.image} high={index===0} className="aspect-[1.7] w-full object-cover transition-transform group-hover:scale-105" /><span className="absolute bottom-3 left-3 rounded-full bg-card/95 px-3 py-1.5 text-xs font-semibold">{t(restaurant.open ? "Za preuzimanje" : "Trenutno zatvoreno")}</span></div><h3 className="mt-3 text-xl font-bold">{restaurant.name}</h3><p className="mt-1 text-sm text-muted-foreground">{t(restaurant.cuisine)} · {restaurant.prepTime}</p></Link>)}</div></section>
          <section className="rounded-[2rem] bg-secondary px-5 py-7 sm:mx-5"><h2 className="text-xl font-extrabold">{t("Iz jelovnika")}</h2><p className="mt-1 text-sm text-muted-foreground">{t("Odaberi jelo i otvori jelovnik restorana.")}</p><div className="mt-5 flex gap-4 overflow-x-auto pb-2">{dishes.map(({ restaurant, item }) => <Link key={`${restaurant.id}-${item.id}`} to="/restoran/$restaurantId" params={{ restaurantId: restaurant.id }} className="w-52 shrink-0"><img src={item.image} alt={t(item.name)} width={400} height={400} loading="lazy" className="aspect-square w-full rounded-3xl object-cover" /><p className="mt-3 text-xs text-muted-foreground">{restaurant.name}</p><h3 className="mt-1 font-semibold">{t(item.name)}</h3><p className="mt-2 font-bold">{formatPrice(item.price)}</p></Link>)}</div></section>
          <Link to="/kategorija/$category" params={{ category: "sve" }} search={{ city, address }} className="mx-5 mt-7 flex items-center justify-between rounded-3xl bg-primary px-6 py-6 text-primary-foreground"><span><strong className="block text-xl">{t("Još nešto fino?")}</strong><span className="mt-1 block text-sm">{t("Pogledaj sve kategorije u svom gradu.")}</span></span><ArrowRight className="size-6 shrink-0" /></Link>
        </>}
      </main>
      <CustomerBottomNav active="discover" />
    </div>
  );
}