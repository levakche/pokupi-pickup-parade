import type { Restaurant } from "@/lib/demo-data";

export const discoverySections = [
  { id: "demand", title: "Najtraženije", description: "Otkrij restorane dostupne u svom gradu.", style: "compact" },
  { id: "pokupi", title: "Na Pokupiju", description: "Lokalni okusi na jednom mjestu.", style: "wide" },
  { id: "recommended", title: "Preporučeno za tebe", description: "Inspiracija za tvoj sljedeći obrok.", style: "wide" },
  { id: "lunch", title: "Ručak za manje od 8,49 €", description: "Mali izbor jela po pristupačnim cijenama.", style: "dishes" },
  { id: "bakery", title: "Pekarnice i slastice", description: "Nešto svježe pečeno ili slatko.", style: "wide" },
  { id: "restaurants", title: "Restorani u tvojoj blizini", description: "Pronađi svoj sljedeći omiljeni restoran.", style: "tiles" },
  { id: "featured", title: "Izdvojeni restorani", description: "Različite kuhinje za svaki dan.", style: "wide" },
  { id: "budget", title: "Povoljan izbor", description: "Ukusna jela po manjim cijenama.", style: "dishes" },
] as const;

export function discoveryContent(rows: Restaurant[], section: string) {
  const restaurants = section === "bakery"
    ? rows.filter((row) => row.categories.includes("Pekara") || row.menu.some((item) => item.category === "Slatko"))
    : rows;
  const dishes = rows.flatMap((restaurant) => restaurant.menu
    .filter((item) => item.price < 8.49)
    .map((item) => ({ restaurant, item })));
  return { restaurants, dishes };
}