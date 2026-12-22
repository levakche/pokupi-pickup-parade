import type { Restaurant } from "@/lib/demo-data";
import { restaurantMatchesCity } from "@/lib/location";
import burger from "@/assets/pokupi-burger.png.asset.json";
import pizza from "@/assets/pokupi-pizza.png.asset.json";
import sushi from "@/assets/pokupi-sushi.png.asset.json";
import salad from "@/assets/pokupi-salad.png.asset.json";
import croissant from "@/assets/pokupi-croissant.png.asset.json";
import coffee from "@/assets/pokupi-coffee.png.asset.json";

export const foodPages = [
  { slug: "pizza", label: "Pizza", image: pizza.url },
  { slug: "burgeri", label: "Burgeri", image: burger.url },
  { slug: "azijska", label: "Azijska", image: sushi.url },
  { slug: "zdravo", label: "Zdravo", image: salad.url },
  { slug: "pekara", label: "Pekara", image: croissant.url },
  { slug: "kava", label: "Kava", image: coffee.url },
];

export function categoryRestaurants(rows: Restaurant[], category: string, city: string, query: string, open: boolean, sort: string) {
  const search = query.trim().toLocaleLowerCase("hr");
  return rows.filter((row) =>
    restaurantMatchesCity(row.address, city) &&
    (category === "Sve" || row.categories.includes(category)) &&
    (!open || row.open) &&
    (!search || [row.name, row.cuisine, ...row.menu.map((item) => item.name)].some((value) => value.toLocaleLowerCase("hr").includes(search))),
  ).sort((a, b) => sort === "price"
    ? Math.min(...a.menu.map((item) => item.price)) - Math.min(...b.menu.map((item) => item.price))
    : a.name.localeCompare(b.name, "hr"));
}