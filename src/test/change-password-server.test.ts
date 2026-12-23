import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { changeVerifiedPassword } from "@/lib/change-password.server";
const mocks = vi.hoisted(() => ({ signInWithPassword: vi.fn(), updateUser: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ auth: mocks }) }));
const caller = { auth: { getUser: async () => ({ data: { user: { id: "owner", email: "owner@example.com" } }, error: null }) } } as unknown as SupabaseClient;
beforeEach(() => { vi.resetAllMocks(); mocks.updateUser.mockResolvedValue({ error: null }); });
describe("Provjera prije promjene lozinke", () => {
  it("ne mijenja lozinku ako trenutačna lozinka nije potvrđena", async () => {
    mocks.signInWithPassword.mockResolvedValue({ error: { message: "wrong" }, data: { user: null } });
    expect(await changeVerifiedPassword(caller, "owner", { current_password: "wrong", password: "ValidNew!123" })).toEqual({ error: "Trenutačna lozinka nije ispravna." });
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });
  it("mijenja samo lozinku potvrđenog vlasnika sesije", async () => {
    mocks.signInWithPassword.mockResolvedValue({ error: null, data: { user: { id: "owner" } } });
    expect(await changeVerifiedPassword(caller, "owner", { current_password: "old", password: "ValidNew!123" })).toEqual({ error: null });
    expect(mocks.signInWithPassword).toHaveBeenCalledWith({ email: "owner@example.com", password: "old" });
    expect(mocks.updateUser).toHaveBeenCalledWith({ current_password: "old", password: "ValidNew!123" });
  });
});
