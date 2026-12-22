import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { ResetPasswordPage } from "@/components/reset-password-page";

const mocks = vi.hoisted(() => ({ getSession: vi.fn(), updateUser: vi.fn(), navigate: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mocks.navigate,
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: mocks } }));
afterEach(cleanup);
beforeEach(() => {
  vi.resetAllMocks();
  mocks.getSession.mockResolvedValue({ data: { session: { user: { id: "test" } } } });
});
describe("Uvjeti pri obnovi lozinke", () => {
  it("prikazuje iste uvjete i odbija novu lozinku bez velikog slova", async () => {
    render(<ResetPasswordPage />);
    const password = await screen.findByLabelText("Nova lozinka");
    fireEvent.change(password, { target: { value: "abcdefg!" } });
    fireEvent.change(screen.getByLabelText("Ponovite lozinku"), { target: { value: "abcdefg!" } });
    const rules = screen.getByRole("list", { name: "Uvjeti lozinke" });
    expect(within(rules).getAllByText("Ispunjeno:")).toHaveLength(3);
    expect(within(rules).getAllByText("Nije ispunjeno:")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Spremi lozinku" }));
    expect(screen.getByRole("alert")).toHaveTextContent("veliko slovo");
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });
});
