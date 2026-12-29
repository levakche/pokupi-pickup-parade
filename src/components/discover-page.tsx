import { useMerchantOffer } from "@/hooks/use-merchant-offer";
import { filterMerchantOffer } from "@/lib/merchant-profile";
import { MerchantOfferFilters } from "@/components/merchant-offer-filters";
import { MerchantPublicImage } from "@/components/merchant-public-image";
import { useRef, useState } from "react";
import { getRouteApi, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ChevronUp, Footprints, Search } from "lucide-react";
import { useCustomerPreferences } from "@/components/customer-preferences";
import { CustomerBottomNav } from "@/components/customer-shell";
import { CustomerAddressHeader } from "@/components/customer-address-header";
import { CustomerAddressPicker } from "@/components/customer-address-picker";
import { useCustomerAddress } from "@/hooks/use-customer-address";
import { useCustomerSession } from "@/hooks/use-customer-session";
import { categoryRestaurants } from "@/lib/food-categories";
import { discoveryContent, discoverySections } from "@/lib/discovery";
import { restaurants, formatPrice, type Restaurant } from "@/lib/demo-data";
import { useFrozenRestaurants } from "@/hooks/use-frozen-restaurants";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function RestaurantCard({ restaurant, compact, tile, t }: { restaurant: Restaurant; compact: boolean; tile: boolean; t: (text: string) => string }) {
  return <Link to="/restoran/$restaurantId" params={{ restaurantId: restaurant.id }} className={cn("block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring", compact ? "flex min-h-28 items-center gap-4 border border-border bg-card p-3 shadow-sm" : "group")}>
    <MerchantPublicImage id={restaurant.id} fallback={restaurant.image} className={cn("object-cover", compact ? "size-20 shrink-0 rounded-xl" : tile ? "aspect-square w-full rounded-2xl" : "aspect-[1.8] w-full rounded-2xl")} />
    <div className={cn("min-w-0", !compact && "mt-3")}><h3 className={cn("font-bold", compact ? "text-base" : "text-lg")}>{restaurant.name}</h3>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t(restaurant.cuisine)} · {restaurant.prepTime}</p>
      <p className="mt-2 flex items-center gap-1.5 text-xs font-medium"><Footprints className="size-3.5 shrink-0" />{t(restaurant.open ? "Za preuzimanje" : "Trenutno zatvoreno")}</p>
    </div>
  </Link>;
}

function DiscoverySection({ section, rows }: { section: typeof discoverySections[number]; rows: Restaurant[] }) {
  const { t } = useCustomerPreferences();
  const rail = useRef<HTMLDivElement>(null);
  const { restaurants: selected, dishes } = discoveryContent(rows, section.id);
  const isDishes = section.style === "dishes";
  const empty = isDishes ? dishes.length === 0 : selected.length === 0;
  return <section aria-labelledby={`discover-${section.id}`} className={cn("py-6 sm:py-8", isDishes && "my-4 rounded-[2rem] bg-secondary")}>
    <div className="flex items-center justify-between gap-4 px-5 sm:px-8"><h2 id={`discover-${section.id}`} className="text-2xl font-extrabold tracking-tight">{t(section.title)}</h2>
      {!empty && <button type="button" aria-label={`${t("Pomakni ponudu")}: ${t(section.title)}`} onClick={() => rail.current?.scrollBy({ left: rail.current.clientWidth * 0.8, behavior: "auto" })} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground focus-visible:outline-2 focus-visible:outline-ring"><ArrowRight className="size-5" /></button>}
    </div>
    <p className="mt-2 px-5 text-sm text-muted-foreground sm:px-8">{t(section.description)}</p>
    {empty ? <p role="status" className="mt-5 px-5 text-sm text-muted-foreground sm:px-8">{t("Trenutačno nema ponude u ovom dijelu za tvoj odabir.")}</p> : <div ref={rail} className={cn("mt-5 overflow-x-auto overscroll-x-contain px-5 pb-3 sm:px-8", section.style === "compact" ? "grid auto-cols-[85%] grid-flow-col grid-rows-3 gap-3 sm:auto-cols-[45%]" : "flex gap-4")}>
      {isDishes ? dishes.map(({ restaurant, item }) => <Link key={`${restaurant.id}-${item.id}`} to="/restoran/$restaurantId" params={{ restaurantId: restaurant.id }} className="w-44 shrink-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-ring sm:w-56"><img src={item.image} alt="" width={320} height={320} loading="lazy" className="aspect-square w-full rounded-2xl object-cover" /><p className="mt-3 text-xs text-muted-foreground">{restaurant.name}</p><h3 className="mt-1 text-lg font-semibold">{t(item.name)}</h3><p className="mt-2 font-bold">{formatPrice(item.price)}</p></Link>) : selected.map((restaurant) => <div key={restaurant.id} className={cn(section.style === "compact" ? "min-w-0" : section.style === "tiles" ? "w-36 shrink-0 sm:w-44" : "w-[85%] shrink-0 sm:w-96")}><RestaurantCard restaurant={restaurant} compact={section.style === "compact"} tile={section.style === "tiles"} t={t} /></div>)}
    </div>}
  </section>;
}

export function DiscoverPage() {
  const { t } = useCustomerPreferences();
  const api = getRouteApi("/kategorija/$category");
  const { q = "" } = api.useSearch();
  const navigate = api.useNavigate();
  const signedIn = useCustomerSession();
  const { city, address, error, isLoading } = useCustomerAddress();
  const [addressOpen, setAddressOpen] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const frozen = useFrozenRestaurants();
  const offer = useMerchantOffer();
  const filters = api.useSearch();
  const rows = categoryRestaurants(filterMerchantOffer(offer.rows.filter((item) => !frozen.includes(item.id)), offer.profiles, filters), "Sve", city, q, false, "name");
  return <div ref={top} className="pokupi-discovery min-h-screen bg-background pb-28 text-foreground">
    <div className="relative overflow-hidden bg-primary pb-16 text-primary-foreground">
      {signedIn ? <CustomerAddressHeader address={address} open={addressOpen} onOpenChange={setAddressOpen}><CustomerAddressPicker address={address} onSave={(nextCity, nextAddress) => { setAddressOpen(false); void navigate({ search: (prev) => ({ ...prev, city: nextCity, address: nextAddress }) }); }} /></CustomerAddressHeader> : <div className="mx-auto max-w-5xl px-5 pt-5"><Link to="/" search={{ city, address }} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-primary-foreground/30 px-5"><ArrowLeft className="size-4" />{address || t("Unesi adresu +")}</Link></div>}
      <div className="relative mx-auto flex min-h-44 max-w-5xl items-center justify-between gap-4 px-5 sm:min-h-56 sm:px-8"><h1 className="relative z-10 text-4xl font-extrabold tracking-tight sm:text-5xl">{t("Otkrij")}</h1></div>
    </div>
    <main className="mx-auto max-w-5xl">
      <div className="sticky top-0 z-20 -mt-7 bg-background/90 px-5 py-2 backdrop-blur-xl sm:px-8"><div className="relative"><Search className="absolute left-4 top-4 size-5 text-muted-foreground" /><Input aria-label={t("Pretraži Pokupi")} placeholder={t("Pretraži Pokupi")} value={q} onChange={(event) => { void navigate({ search: (prev) => ({ ...prev, q: event.target.value }), replace: true }); }} className="h-14 rounded-full border-border bg-secondary pl-12 text-base" /></div></div>
      <MerchantOfferFilters value={filters} onChange={next=>void navigate({search:prev=>({...prev,...next})})}/>
      {offer.error && <p role="alert" className="px-5">{t("Ponudu nije moguće učitati.")}<button onClick={()=>void offer.refetch()}>{t("Pokušaj ponovno")}</button></p>}
      {isLoading && <p role="status" className="px-5 py-4 text-sm">{t("Učitavam spremljenu adresu…")}</p>}
      {error && <p role="alert" className="px-5 py-4 text-sm text-destructive">{t("Spremljenu adresu nije moguće učitati. Pokušaj ponovno na početnoj.")}</p>}
      {!city ? <section className="m-5 rounded-3xl bg-secondary p-6"><h2 className="text-xl font-bold">{t("Što ima u tvojoj blizini?")}</h2><p className="mt-2 text-sm text-muted-foreground">{t("Unesi adresu da prikažemo ponudu za tvoj grad.")}</p>{signedIn ? <button type="button" onClick={() => setAddressOpen(true)} className="mt-5 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">{t("Unesi adresu +")}</button> : <Link to="/" className="mt-5 inline-flex rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">{t("Unesi adresu +")}</Link>}</section> : rows.length === 0 ? <section role="status" className="px-5 py-12"><h2 className="text-xl font-bold">{t("Nema rezultata za ovaj odabir")}</h2><p className="mt-2 text-sm text-muted-foreground">{t("Pokušaj s drugom kategorijom ili ukloni filtre. Ponuda je zasad dostupna samo za Zagreb.")}</p></section> : discoverySections.map((section) => <DiscoverySection key={section.id} section={section} rows={rows} />)}
      <div className="flex justify-center py-6"><button type="button" onClick={() => top.current?.scrollIntoView({ behavior: "auto", block: "start" })} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-border bg-card px-5 font-semibold focus-visible:outline-2 focus-visible:outline-ring"><ChevronUp className="size-5" />{t("Na vrh")}</button></div>
    </main>
    <CustomerBottomNav active="discover" />
  </div>;
}