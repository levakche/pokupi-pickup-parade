import { createFileRoute } from "@tanstack/react-router";

import { CartPage } from "@/components/cart-page";

export const Route = createFileRoute("/kosarica")({
  head: () => ({
    meta: [
      { title: "Košarica | Pokupi" },
      { name: "description", content: "Pregledaj odabrana jela, promijeni količine i nastavi na naplatu." },
      { property: "og:title", content: "Košarica | Pokupi" },
      { property: "og:description", content: "Pregledaj odabrana jela, promijeni količine i nastavi na naplatu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});
