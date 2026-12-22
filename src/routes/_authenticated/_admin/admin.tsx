import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { AdminPortal } from "@/components/admin-portal";

export const Route = createFileRoute("/_authenticated/_admin/admin")({
  validateSearch: (search: Record<string, unknown>): { tab?: string; restoran?: string; razdoblje?: string } => {
    const text = (key: string) => (typeof search[key] === "string" ? search[key] : undefined);
    const [tab, restoran, razdoblje] = [text("tab"), text("restoran"), text("razdoblje")];
    return { ...(tab ? { tab } : {}), ...(restoran ? { restoran } : {}), ...(razdoblje ? { razdoblje } : {}) };
  },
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
  const { tab, restoran, razdoblje } = Route.useSearch();
  const navigate = useNavigate();
  return <AdminPortal tab={tab ?? "pregled"} restaurantId={restoran} period={razdoblje} onNavigate={(search) => void navigate({ to: "/admin", search })} />;
}
