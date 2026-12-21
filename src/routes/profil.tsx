import { createFileRoute } from "@tanstack/react-router";

import { CustomerProfile } from "@/components/customer-profile";

export const Route = createFileRoute("/profil")({
  head: () => ({
    meta: [
      { title: "Moj profil | Pokupi" },
      { name: "description", content: "Upravljaj svojim Pokupi profilom i probnim postavkama." },
      { property: "og:title", content: "Moj profil | Pokupi" },
      {
        property: "og:description",
        content: "Upravljaj svojim Pokupi profilom i probnim postavkama.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CustomerProfile,
});
