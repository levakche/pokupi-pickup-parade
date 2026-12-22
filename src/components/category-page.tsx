import { getRouteApi, Link } from "@tanstack/react-router";
import { ArrowLeft, MapPin, Search, Footprints, ArrowRight } from "lucide-react";
import { categoryRestaurants, foodPages } from "@/lib/food-categories";
import { restaurants, formatPrice } from "@/lib/demo-data";
import { CustomerBottomNav } from "@/components/customer-shell";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export function CategoryPage() {
  const api = getRouteApi("/kategorija/$category");
  const { category } = api.useParams();
  const { city = "", address = "", q = "", open = false, sort = "name" } = api.useSearch();
  const navigate = api.useNavigate();
  const title = foodPages.find((item) => item.slug === category)?.label ?? "Sva hrana";
  const rows = categoryRestaurants(restaurants, title === "Sva hrana" ? "Sve" : title, city, q, open, sort);
  const dishes = rows.flatMap((restaurant) => restaurant.menu.slice(0, 2).map((item) => ({ restaurant, item })));
  return (
    <div className="pokupi-discovery min-h-screen bg-background pb-24 text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-5 py-4">
          <Link to="/" search={{ city, address }} aria-label="Natrag na početnu" className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-card"><ArrowLeft className="size-5" /></Link>
          <Link to="/" search={{ city, address }} className="flex min-h-11 min-w-0 items-center gap-2 rounded-full border border-border bg-secondary px-4 text-sm font-semibold"><MapPin className="size-4 shrink-0" /><span className="truncate">{address || (city ? `Ponuda za ${city}` : "Unesi adresu +")}</span></Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl">
        <section className="px-5 pt-5">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          <div className="relative mt-5"><Search className="absolute left-4 top-3.5 size-5 text-muted-foreground" /><Input aria-label={`Pretraži: ${title}`} placeholder={`Pretraži ${title.toLocaleLowerCase("hr")}`} value={q} onChange={(event) => { void navigate({ search: (prev) => ({ ...prev, q: event.target.value }), replace: true }); }} className="h-12 rounded-full bg-secondary pl-12" /></div>
          <nav aria-label="Kategorije hrane" className="mt-6 flex gap-5 overflow-x-auto pb-3">
            {foodPages.map((food) => <Link key={food.slug} to="/kategorija/$category" params={{ category: food.slug }} search={{ city, address }} aria-current={category === food.slug ? "page" : undefined} className="flex w-20 shrink-0 flex-col items-center gap-2 text-xs font-semibold"><img src={food.image} alt="" width={80} height={80} className={cn("size-20 rounded-full bg-secondary p-2", category === food.slug && "ring-2 ring-primary ring-offset-2")} /><span>{food.label}</span></Link>)}
          </nav>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="flex h-10 items-center gap-2 rounded-full bg-secondary px-4 text-xs font-semibold"><Footprints className="size-4" />Preuzimanje</span>
            <button type="button" aria-pressed={open} onClick={() => { void navigate({ search: (prev) => ({ ...prev, open: !open }) }); }} className={cn("h-10 rounded-full border border-border px-4 text-xs font-semibold", open ? "bg-primary text-primary-foreground" : "bg-card")}>Otvoreno sada</button>
            <Select value={sort === "price" ? "price" : "name"} onValueChange={(value) => { void navigate({ search: (prev) => ({ ...prev, sort: value }) }); }}><SelectTrigger aria-label="Poredaj restorane" className="h-10 w-40 rounded-full bg-card text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="name">Po nazivu</SelectItem><SelectItem value="price">Najniža cijena</SelectItem></SelectContent></Select>
          </div>
        </section>
        {!city ? <section className="mx-5 mt-8 rounded-3xl bg-secondary p-6"><h2 className="text-xl font-bold">Što ima u tvojoj blizini?</h2><p className="mt-2 text-sm text-muted-foreground">Unesi adresu da prikažemo ponudu za tvoj grad.</p><Link to="/" className="mt-5 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Unesi adresu +</Link></section> : rows.length === 0 ? <section role="status" className="px-5 py-12"><h2 className="text-xl font-bold">Nema rezultata za ovaj odabir</h2><p className="mt-2 text-sm text-muted-foreground">Pokušaj s drugom kategorijom ili ukloni filtre. Probna ponuda dostupna je samo za Zagreb.</p></section> : <>
          <section className="px-5 pb-8 pt-8"><div className="flex items-center justify-between"><h2 className="text-xl font-extrabold">{title === "Sva hrana" ? "Restorani za tebe" : `${title} u tvojoj blizini`}</h2><span className="text-xs text-muted-foreground">{city}</span></div><p className="mt-2 text-xs text-muted-foreground">Probna ponuda · primjeri restorana i cijena</p><div className="mt-5 grid gap-7 sm:grid-cols-2">{rows.map((restaurant, index) => <Link key={restaurant.id} to="/restoran/$restaurantId" params={{ restaurantId: restaurant.id }} className="group block"><div className="relative overflow-hidden rounded-3xl"><img src={restaurant.image} alt={restaurant.cuisine} width={800} height={500} loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} className="aspect-[1.7] w-full object-cover transition-transform group-hover:scale-105" /><span className="absolute bottom-3 left-3 rounded-full bg-card/95 px-3 py-1.5 text-xs font-semibold">{restaurant.open ? "Za preuzimanje" : "Trenutno zatvoreno"}</span></div><h3 className="mt-3 text-xl font-bold">{restaurant.name}</h3><p className="mt-1 text-sm text-muted-foreground">{restaurant.cuisine} · {restaurant.prepTime}</p></Link>)}</div></section>
          <section className="rounded-[2rem] bg-secondary px-5 py-7 sm:mx-5"><h2 className="text-xl font-extrabold">Iz jelovnika</h2><p className="mt-1 text-sm text-muted-foreground">Odaberi jelo i otvori jelovnik restorana.</p><div className="mt-5 flex gap-4 overflow-x-auto pb-2">{dishes.map(({ restaurant, item }) => <Link key={`${restaurant.id}-${item.id}`} to="/restoran/$restaurantId" params={{ restaurantId: restaurant.id }} className="w-52 shrink-0"><img src={item.image} alt={item.name} width={400} height={400} loading="lazy" className="aspect-square w-full rounded-3xl object-cover" /><p className="mt-3 text-xs text-muted-foreground">{restaurant.name}</p><h3 className="mt-1 font-semibold">{item.name}</h3><p className="mt-2 font-bold">{formatPrice(item.price)}</p></Link>)}</div></section>
          <Link to="/kategorija/$category" params={{ category: "sve" }} search={{ city, address }} className="mx-5 mt-7 flex items-center justify-between rounded-3xl bg-primary px-6 py-6 text-primary-foreground"><span><strong className="block text-xl">Još nešto fino?</strong><span className="mt-1 block text-sm">Pogledaj sve kategorije u svom gradu.</span></span><ArrowRight className="size-6 shrink-0" /></Link>
        </>}
      </main>
      <CustomerBottomNav active="home" />
    </div>
  );
}