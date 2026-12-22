import { createFileRoute } from "@tanstack/react-router";

import { ForgotPasswordPage } from "@/components/forgot-password-page";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Zaboravljena lozinka | Pokupi" },
      {
        name: "description",
        content: "Zatražite poveznicu za postavljanje nove lozinke za svoj Pokupi račun.",
      },
      { property: "og:title", content: "Zaboravljena lozinka | Pokupi" },
      {
        property: "og:description",
        content: "Zatražite poveznicu za postavljanje nove lozinke za svoj Pokupi račun.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ForgotPasswordPage,
});
