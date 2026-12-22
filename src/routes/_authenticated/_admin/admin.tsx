import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { AdminPortal, type AdminTab } from "@/components/admin-portal";

export const Route = createFileRoute("/_authenticated/_admin/admin")({
  validateSearch: (search: Record<string, unknown>): { tab?: string } => (typeof search["tab"] === "string" ? { tab: search["tab"] } : {}),
  head: () => ({
    meta: [
      { title: "Administratorski pregled | Pokupi" },
      {
        name: "description",
        content: "Pregled svih restorana, narudžbi, provizija i isplata u Pokupi sustavu.",
      },
      { property: "og:title", content: "Administratorski pregled | Pokupi" },
      {
        property: "og:description",
        content: "Pregled svih restorana, narudžbi, provizija i isplata u Pokupi sustavu.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminRoute,
});

function AdminRoute() {
  const { tab } = Route.useSearch();
  const navigate = useNavigate();
  return <AdminPortal tab={tab ?? "pregled"} onTabChange={(next: AdminTab) => void navigate({ to: "/admin", search: { tab: next } })} />;
}
