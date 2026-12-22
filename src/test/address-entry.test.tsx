import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AddressEntry } from "@/components/address-entry";

const mocks = vi.hoisted(() => ({ suggest: vi.fn(), resolve: vi.fn(), find: vi.fn(), persist: vi.fn() }));
vi.mock("@/lib/location.functions", () => ({ suggestAddress: mocks.suggest, resolveAddress: mocks.resolve, findAddress: mocks.find, saveCustomerAddress: mocks.persist }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
afterEach(cleanup);
beforeEach(() => { vi.resetAllMocks(); mocks.suggest.mockResolvedValue([{ id: "street", address: "Ilica 13, Zagreb" }]); mocks.resolve.mockResolvedValue({ city: "Zagreb", address: "Ilica 13, Zagreb" }); mocks.persist.mockImplementation(({ data }: { data: unknown }) => Promise.resolve(data)); });
function setup(signedIn = true) {
  const onSave = vi.fn();
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><AddressEntry signedIn={signedIn} initialAddress="" onSave={onSave} /></QueryClientProvider>);
  return onSave;
}
describe("Potvrda i pamćenje adrese", () => {
  it("prikazuje prijedlog tijekom tipkanja, ali pamti adresu tek nakon Spremi", async () => {
    const onSave = setup();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Ilica" } });
    fireEvent.click(await screen.findByRole("button", { name: "Ilica 13, Zagreb" }));
    expect(mocks.persist).not.toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Spremi" }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith("Zagreb", "Ilica 13, Zagreb"));
    expect(mocks.persist).toHaveBeenCalledWith({ data: { city: "Zagreb", address: "Ilica 13, Zagreb" } });
    expect(mocks.resolve.mock.calls[0]?.[0].data.sessionToken).toBe(mocks.suggest.mock.calls[0]?.[0].data.sessionToken);
  });
  it("ne potvrđuje adresu ako spremanje u račun ne uspije", async () => {
    mocks.persist.mockRejectedValue(new Error("Spremanje nije uspjelo"));
    const onSave = setup();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Ilica" } });
    fireEvent.click(await screen.findByRole("button", { name: "Ilica 13, Zagreb" }));
    fireEvent.click(screen.getByRole("button", { name: "Spremi" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Spremanje nije uspjelo");
    expect(onSave).not.toHaveBeenCalled();
  });
  it("gostu potvrđuje upisani grad bez Google poziva i bez spremanja u tuđi račun", async () => {
    const onSave = setup(false);
    expect(screen.queryByRole("button", { name: /^Spremi$/ })).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Ilica 13, Zagreb" } });
    fireEvent.click(screen.getByRole("button", { name: /^Prikaži ponudu$/ }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith("Zagreb", "Ilica 13, Zagreb"));
    expect(mocks.suggest).not.toHaveBeenCalled();
    expect(mocks.persist).not.toHaveBeenCalled();
  });
});