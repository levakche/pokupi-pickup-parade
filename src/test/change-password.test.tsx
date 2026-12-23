import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ChangePassword } from "@/components/change-password";

const mocks = vi.hoisted(() => ({ updateUser: vi.fn(), resetPasswordForEmail: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => mocks.updateUser }));
vi.mock("@/lib/change-password.functions", () => ({ changeAccountPassword: vi.fn() }));
vi.mock("@/components/customer-preferences", () => ({ useCustomerPreferences: () => ({ t: (text: string) => text }) }));
afterEach(cleanup);
beforeEach(() => { vi.resetAllMocks(); mocks.updateUser.mockResolvedValue({ error: null }); });
function fill(current: string, password: string) {
  fireEvent.change(screen.getByLabelText("Trenutačna lozinka"), { target: { value: current } });
  fireEvent.change(screen.getByLabelText("Nova lozinka"), { target: { value: password } });
}
describe("Promjena lozinke prijavljenog korisnika", () => {
  it("traži trenutačnu lozinku i sve uvjete nove lozinke", () => {
    render(<ChangePassword />);
    fill("", "UniqueNew!2026");
    expect(screen.getByRole("button", { name: "Gotovo" })).toBeDisabled();
    fill("old-value", "abcdefgh!");
    expect(screen.getByRole("button", { name: "Gotovo" })).toBeDisabled();
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });
  it("izravno sprema uz trenutačnu lozinku i ne šalje mail", async () => {
    render(<ChangePassword />);
    fill("old-value", "UniqueNew!2026");
    fireEvent.click(screen.getByRole("button", { name: "Gotovo" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Lozinka je promijenjena."));
    expect(mocks.updateUser).toHaveBeenCalledExactlyOnceWith({ data: { password: "UniqueNew!2026", current_password: "old-value" } });
    expect(mocks.resetPasswordForEmail).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Nova lozinka")).toHaveValue("");
  });
  it("ne prikazuje uspjeh kad trenutačna lozinka nije ispravna", async () => {
    mocks.updateUser.mockResolvedValue({ error: "Trenutačna lozinka nije ispravna." });
    render(<ChangePassword />);
    fill("wrong-value", "UniqueNew!2026");
    fireEvent.click(screen.getByRole("button", { name: "Gotovo" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Trenutačna lozinka nije ispravna.");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
