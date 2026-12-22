import { supabase } from "@/integrations/supabase/client";

// Presentation redirects only; protected spaces keep their server-side role guards.
export async function accountDestination(userId: string) {
  for (const role of ["admin", "restaurant", "customer"] as const) {
    const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: role });
    if (error)
      throw new Error("Pristup računu trenutno nije moguće provjeriti. Pokušajte ponovno.");
    if (data)
      return role === "admin"
        ? ("/admin" as const)
        : role === "restaurant"
          ? ("/restoran" as const)
          : ("/" as const);
  }
  throw new Error("Ovaj račun nema dodijeljenu ulogu. Pokušajte ponovno kasnije.");
}

export type AccountHome = "/admin" | "/restoran" | "/";
const sharedPaths = ["/auth", "/prijava", "/registracija", "/forgot-password", "/reset-password", "/uvjeti-koristenja", "/pravila-privatnosti", "/pravila-kolacica", "/impressum", "/partnership"];

// Which space a path belongs to: the admin space, the restaurant space, the customer app, or pages every account may open.
export function spaceForPath(pathname: string): AccountHome | "shared" {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/admin" || path.startsWith("/admin/")) return "/admin";
  if (path === "/restoran") return "/restoran";
  return sharedPaths.includes(path) ? "shared" : "/";
}

// Each account stays in its own space: where to send a signed-in account that opened another role's page, or null to stay.
export function redirectFor(pathname: string, home: AccountHome): AccountHome | null {
  const space = spaceForPath(pathname);
  return space === "shared" || space === home ? null : home;
}
