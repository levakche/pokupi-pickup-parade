import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";

import { RestaurantPortal, type RestaurantTab } from "@/components/restaurant-portal";

export const Route = createFileRoute("/restoran/")({
  validateSearch: (search: Record<string, unknown>) => ({
    tab: typeof search["tab"] === "string" ? search["tab"] : "narudzbe",
  }),
  // Only accounts with the restaurant role may open the restaurant space.
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    const role = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "restaurant" });
    if (role.error || !role.data) throw redirect({ to: "/auth" });
  },
  head: () => ({
    meta: [
      { title: "Prostor restorana | Pokupi" },
      {
        name: "description",
        content: "Upravljaj narudžbama, jelovnikom, radnim vremenom, uvidom i isplatama restorana.",
      },
      { property: "og:title", content: "Prostor restorana | Pokupi" },
      {
        property: "og:description",
        content: "Upravljaj narudžbama, jelovnikom, radnim vremenom, uvidom i isplatama restorana.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RestaurantRoute,
});

function RestaurantRoute() {
  const { tab } = Route.useSearch();
  const navigate = useNavigate();

  return (
    <RestaurantPortal
      tab={tab}
      onTabChange={(nextTab: RestaurantTab) => {
        void navigate({ to: "/restoran", search: { tab: nextTab } });
      }}
    />
  );
}
