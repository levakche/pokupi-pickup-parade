import { createFileRoute } from "@tanstack/react-router";

import { CheckoutPage } from "@/components/checkout-page";

export const Route = createFileRoute("/naplata")({
  head: () => ({
    meta: [
      { title: "Naplata | Pokupi" },
      { name: "description", content: "Odaberi prikup ili dostavu i način plaćanja za svoju narudžbu." },
      { property: "og:title", content: "Naplata | Pokupi" },
      { property: "og:description", content: "Odaberi prikup ili dostavu i način plaćanja za svoju narudžbu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});
