import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { CustomerOrders } from "@/components/customer-orders";

export const Route = createFileRoute("/narudzbe")({
  validateSearch: z.object({ tab: z.string().optional(), order: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Moje narudžbe | Pokupi" },
      {
        name: "description",
        content: "Prati aktivne narudžbe i kodove za preuzimanje u Pokupi aplikaciji.",
      },
      { property: "og:title", content: "Moje narudžbe | Pokupi" },
      {
        property: "og:description",
        content: "Prati aktivne narudžbe i kodove za preuzimanje u Pokupi aplikaciji.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CustomerOrders,
});
