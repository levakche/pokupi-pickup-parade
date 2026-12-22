import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { SignupPage } from "@/components/signup-page";
const mocks = vi.hoisted(() => ({ signup: vi.fn(), navigate: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mocks.navigate,
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { signUp: mocks.signup } } }));
afterEach(cleanup);
beforeEach(() => {
  vi.resetAllMocks();
  mocks.signup.mockResolvedValue({ data: { session: null }, error: null });
});
function fill(repeated = "StrongPass123!") {
  fireEvent.change(screen.getByLabelText("Ime"), { target: { value: "Ivana" } });
  fireEvent.change(screen.getByLabelText("E-adresa"), { target: { value: "ivana@example.com" } });
  fireEvent.change(screen.getByLabelText("Lozinka", { exact: true }), {
    target: { value: "StrongPass123!" },
  });
  fireEvent.change(screen.getByLabelText("Potvrdi lozinku"), { target: { value: repeated } });
  fireEvent.click(screen.getByRole("button", { name: "Kreiraj račun" }));
}
describe("Registracija korisnika", () => {
  it("shows unmet rules and updates each rule as the password is typed", () => {
    render(<SignupPage />);
    const rules = screen.getByRole("list", { name: "Uvjeti lozinke" });
    expect(within(rules).getAllByText("Nije ispunjeno:")).toHaveLength(4);
    fireEvent.change(screen.getByLabelText("Lozinka", { exact: true }), { target: { value: "A" } });
    expect(within(rules).getAllByText("Ispunjeno:")).toHaveLength(1);
    fireEvent.change(screen.getByLabelText("Lozinka", { exact: true }), {
      target: { value: "Abcdefg!" },
    });
    expect(within(rules).getAllByText("Ispunjeno:")).toHaveLength(4);
    expect(within(rules).queryByText("Nije ispunjeno:")).not.toBeInTheDocument();
  });
  it("does not submit a password missing a required special character", () => {
    render(<SignupPage />);
    fireEvent.change(screen.getByLabelText("Ime"), { target: { value: "Ivana" } });
    fireEvent.change(screen.getByLabelText("E-adresa"), { target: { value: "ivana@example.com" } });
    fireEvent.change(screen.getByLabelText("Lozinka", { exact: true }), {
      target: { value: "Abcdefg1" },
    });
    fireEvent.change(screen.getByLabelText("Potvrdi lozinku"), { target: { value: "Abcdefg1" } });
    fireEvent.click(screen.getByRole("button", { name: "Kreiraj račun" }));
    expect(screen.getByRole("alert")).toHaveTextContent("poseban znak");
    expect(mocks.signup).not.toHaveBeenCalled();
  });
  it("šalje ime bez izbora ili slanja uloge i čeka potvrdu e-adrese", async () => {
    render(<SignupPage />);
    fill();
    await waitFor(() =>
      expect(mocks.signup).toHaveBeenCalledWith({
        email: "ivana@example.com",
        password: "StrongPass123!",
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
          data: { display_name: "Ivana" },
        },
      }),
    );
    expect(await screen.findByRole("status")).toHaveTextContent("Provjeri e-poštu");
    expect(mocks.navigate).not.toHaveBeenCalled();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });
  it("ne registrira kad potvrda lozinke nije ista", () => {
    render(<SignupPage />);
    fill("DifferentPass123!");
    expect(screen.getByRole("alert")).toHaveTextContent("Lozinke se ne podudaraju.");
    expect(mocks.signup).not.toHaveBeenCalled();
  });
  it("prikazuje grešku i dopušta ponovni pokušaj", async () => {
    mocks.signup.mockResolvedValue({ data: { session: null }, error: { code: "weak_password" } });
    render(<SignupPage />);
    fill();
    expect(await screen.findByRole("alert")).toHaveTextContent("procurjelih lozinki");
    expect(screen.getByRole("button", { name: "Kreiraj račun" })).toBeEnabled();
  });
});
