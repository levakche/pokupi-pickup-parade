import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/uvjeti-koristenja")({
  head: () => ({
    meta: [
      { title: "Uvjeti korištenja | Pokupi" },
      { name: "description", content: "Informacije o korištenju Pokupija i korisničkom računu." },
      { property: "og:title", content: "Uvjeti korištenja | Pokupi" },
      {
        property: "og:description",
        content: "Informacije o korištenju Pokupija i korisničkom računu.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => <LegalPage kind="terms" />,
});
