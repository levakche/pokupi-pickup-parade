import { createFileRoute } from "@tanstack/react-router";
import { SignupPage } from "@/components/signup-page";

export const Route = createFileRoute("/registracija")({
  head: () => ({
    meta: [
      { title: "Kreiraj korisnički račun | Pokupi" },
      { name: "description", content: "Kreiraj Pokupi korisnički račun za naručivanje hrane." },
      { property: "og:title", content: "Kreiraj korisnički račun | Pokupi" },
      {
        property: "og:description",
        content: "Kreiraj Pokupi korisnički račun za naručivanje hrane.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SignupPage,
});
