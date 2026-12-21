import { createFileRoute } from "@tanstack/react-router";

import { AuthPage } from "@/components/auth-page";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Administratorska prijava | Pokupi" },
      {
        name: "description",
        content: "Sigurna prijava glavnog administratora u Pokupi administratorski pregled.",
      },
      { property: "og:title", content: "Administratorska prijava | Pokupi" },
      {
        property: "og:description",
        content: "Sigurna prijava glavnog administratora u Pokupi administratorski pregled.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});
