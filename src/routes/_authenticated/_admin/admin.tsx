import { createFileRoute } from "@tanstack/react-router";

import { AdminPortal } from "@/components/admin-portal";

export const Route = createFileRoute("/_authenticated/_admin/admin")({
  head: () => ({
    meta: [
      { title: "Administratorski pregled | Pokupi" },
      {
        name: "description",
        content: "Pregled svih restorana, narudžbi, provizija i isplata u Pokupi sustavu.",
      },
      { property: "og:title", content: "Administratorski pregled | Pokupi" },
      {
        property: "og:description",
        content: "Pregled svih restorana, narudžbi, provizija i isplata u Pokupi sustavu.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPortal,
});
