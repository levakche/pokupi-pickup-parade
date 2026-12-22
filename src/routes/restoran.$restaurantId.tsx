import { createFileRoute, Link } from "@tanstack/react-router";

import { RestaurantMenu } from "@/components/restaurant-menu";
import { useCustomerPreferences } from "@/components/customer-preferences";
import { useFrozenRestaurants } from "@/hooks/use-frozen-restaurants";
import { getRestaurant } from "@/lib/demo-data";

export const Route = createFileRoute("/restoran/$restaurantId")({
  head: () => ({
    meta: [
      { title: "Jelovnik restorana | Pokupi" },
      {
        name: "description",
        content: "Pregledaj jelovnik, odaberi dodatke i naruči za preuzimanje ili dostavu.",
      },
      { property: "og:title", content: "Jelovnik restorana | Pokupi" },
      {
        property: "og:description",
        content: "Pregledaj jelovnik, odaberi dodatke i naruči za preuzimanje ili dostavu.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RestaurantMenuRoute,
});

function RestaurantMenuRoute() {
  const { restaurantId } = Route.useParams();
  const restaurant = getRestaurant(restaurantId);
  const frozen = useFrozenRestaurants();
  const { t } = useCustomerPreferences();

  if (restaurant && frozen.includes(restaurant.id)) {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-3xl font-bold">{t("Restoran trenutačno ne prima narudžbe.")}</h1>
        <p className="mt-3 text-muted-foreground">{t("Pogledaj ostalu ponudu u svojoj blizini.")}</p>
        <Link to="/" className="mt-6 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">{t("Natrag na početnu")}</Link>
      </main>
    );
  }

  if (!restaurant) {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-3xl font-bold">Restoran nije pronađen</h1>
        <p className="mt-3 text-muted-foreground">
          Provjeri poveznicu ili se vrati na popis restorana.
        </p>
        <Link
          to="/"
          className="mt-6 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground"
        >
          Natrag na početnu
        </Link>
      </main>
    );
  }

  return <RestaurantMenu restaurant={restaurant} />;
}
