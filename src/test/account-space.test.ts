import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { redirectFor } from "@/lib/account-destination";

describe("each role stays in its own space", () => {
  it("a customer cannot open the admin or restaurant space", () => {
    expect(redirectFor("/admin", "/")).toBe("/");
    expect(redirectFor("/restoran", "/")).toBe("/");
    expect(redirectFor("/restoran/pizzeria-mondo", "/")).toBeNull();
    expect(redirectFor("/narudzbe", "/")).toBeNull();
  });
  it("an admin cannot open the restaurant space or customer pages", () => {
    for (const path of ["/restoran", "/", "/profil", "/kosarica", "/restoran/pizzeria-mondo", "/kategorija/pizza"]) expect(redirectFor(path, "/admin")).toBe("/admin");
    expect(redirectFor("/admin", "/admin")).toBeNull();
  });
  it("a restaurant cannot open the admin space or customer pages", () => {
    for (const path of ["/admin", "/", "/narudzbe", "/naplata", "/restoran/burger-bb"]) expect(redirectFor(path, "/restoran")).toBe("/restoran");
    expect(redirectFor("/restoran/", "/restoran")).toBeNull();
  });
  it("sign-in, password and legal pages stay open to every role", () => {
    for (const path of ["/auth", "/reset-password", "/uvjeti-koristenja"]) expect(redirectFor(path, "/admin")).toBeNull();
  });
});
