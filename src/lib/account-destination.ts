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
