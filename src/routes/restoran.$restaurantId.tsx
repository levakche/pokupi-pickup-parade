import { createFileRoute, Link } from "@tanstack/react-router";

import { RestaurantMenu } from "@/components/restaurant-menu";
import { useCustomerPreferences } from "@/components/customer-preferences";
import { useFrozenRestaurants } from "@/hooks/use-frozen-restaurants";
import { useMerchantOffer } from "@/hooks/use-merchant-offer";
import { MerchantPublicImage } from "@/components/merchant-public-image";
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
  const offer = useMerchantOffer();
  const restaurant = offer.rows.find(r=>r.id===restaurantId);
  const frozen = useFrozenRestaurants();
  const { t } = useCustomerPreferences();

  if (offer.isPending) return <p role="status" className="p-6">Učitavam restoran…</p>;
  if (offer.error) return <p role="alert" className="p-6">Restoran nije moguće učitati.<button onClick={()=>void offer.refetch()}>Pokušaj ponovno</button></p>;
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

  if (!restaurant.menu.length) return <main className="mx-auto max-w-3xl px-5 py-8"><MerchantPublicImage id={restaurant.id} className="aspect-[1.8] w-full rounded-xl object-cover" high/><h1 className="mt-5 text-3xl font-bold">{restaurant.name}</h1><p className="mt-2">{restaurant.cuisine} · {restaurant.address}</p><p className="mt-4">{restaurant.description}</p><p role="status" className="mt-6">Jelovnik još nije dostupan za naručivanje.</p><Link to="/" className="mt-6 inline-block underline">Natrag na početnu</Link></main>;
  return <RestaurantMenu restaurant={restaurant} />;
}
