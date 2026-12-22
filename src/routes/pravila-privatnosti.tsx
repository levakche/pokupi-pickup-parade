import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/pravila-privatnosti")({
  head: () => ({
    meta: [
      { title: "Pravila privatnosti | Pokupi" },
      {
        name: "description",
        content: "Informacije o podacima korisničkog računa i adresi ponude.",
      },
      { property: "og:title", content: "Pravila privatnosti | Pokupi" },
      {
        property: "og:description",
        content: "Informacije o podacima korisničkog računa i adresi ponude.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => <LegalPage kind="privacy" />,
});
