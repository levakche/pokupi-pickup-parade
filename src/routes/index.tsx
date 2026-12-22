import { z } from "zod";
import { createFileRoute } from "@tanstack/react-router";

import { CustomerHome } from "@/components/customer-home";

export const Route = createFileRoute("/")({
  validateSearch: z.object({ city: z.string().optional(), address: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Pokupi — naruči unaprijed i pokupi bez čekanja" },
      {
        name: "description",
        content:
          "Pregledaj lokalne restorane, naruči omiljena jela unaprijed i pokupi ih bez čekanja.",
      },
      { property: "og:title", content: "Pokupi — naruči unaprijed i pokupi bez čekanja" },
      {
        property: "og:description",
        content:
          "Pregledaj lokalne restorane, naruči omiljena jela unaprijed i pokupi ih bez čekanja.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CustomerHome,
});
