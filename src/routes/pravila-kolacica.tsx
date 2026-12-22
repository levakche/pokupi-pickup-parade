import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/pravila-kolacica")({
  head: () => ({
    meta: [
      { title: "Pravila kolačića | Pokupi" },
      { name: "description", content: "Informacije o sesiji prijave i pohrani u pregledniku." },
      { property: "og:title", content: "Pravila kolačića | Pokupi" },
      {
        property: "og:description",
        content: "Informacije o sesiji prijave i pohrani u pregledniku.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => <LegalPage kind="cookies" />,
});
