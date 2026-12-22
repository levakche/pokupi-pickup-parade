import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/impressum")({
  head: () => ({
    meta: [
      { title: "Impressum | Pokupi" },
      {
        name: "description",
        content: "Podaci o Fluent Media Studio i odgovornoj osobi za Pokupi.",
      },
      { property: "og:title", content: "Impressum | Pokupi" },
      {
        property: "og:description",
        content: "Podaci o Fluent Media Studio i odgovornoj osobi za Pokupi.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => <LegalPage kind="impressum" />,
});
