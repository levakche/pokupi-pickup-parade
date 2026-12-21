import { createFileRoute } from "@tanstack/react-router";

import { ResetPasswordPage } from "@/components/reset-password-page";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nova lozinka | Pokupi" },
      { name: "description", content: "Postavite novu lozinku za svoj Pokupi račun." },
      { property: "og:title", content: "Nova lozinka | Pokupi" },
      { property: "og:description", content: "Postavite novu lozinku za svoj Pokupi račun." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});
