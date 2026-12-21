import { createFileRoute } from "@tanstack/react-router";

import { LoginPage } from "@/components/login-page";

export const Route = createFileRoute("/prijava")({
  head: () => ({
    meta: [
      { title: "Prijava | Pokupi" },
      { name: "description", content: "Odaberi probnu ulogu i otvori svoj Pokupi prostor." },
      { property: "og:title", content: "Prijava | Pokupi" },
      { property: "og:description", content: "Odaberi probnu ulogu i otvori svoj Pokupi prostor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});
