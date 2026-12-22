import { createFileRoute } from "@tanstack/react-router";

import { AuthPage } from "@/components/auth-page";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Prijava | Pokupi" },
      {
        name: "description",
        content: "Prijavi se u Pokupi ili kreiraj korisnički račun za naručivanje hrane.",
      },
      { property: "og:title", content: "Prijava | Pokupi" },
      {
        property: "og:description",
        content: "Prijavi se u Pokupi ili kreiraj korisnički račun za naručivanje hrane.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});
