import { renderHook, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { CustomerSessionContext } from "@/hooks/use-customer-session";
import { useCustomerAddress } from "@/hooks/use-customer-address";

const state = vi.hoisted(() => ({ search: {} as { city?: string; address?: string }, read: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ useSearch: () => state.search }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => state.read }));
vi.mock("@/lib/location.functions", () => ({ getSavedAddress: vi.fn() }));
afterEach(() => { cleanup(); state.search = {}; state.read.mockReset(); });
function wrapper(signedIn: boolean) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}><CustomerSessionContext.Provider value={signedIn}>{children}</CustomerSessionContext.Provider></QueryClientProvider>;
}
describe("Saved customer address", () => {
  it("restores the account address when arriving from a page without address parameters", async () => {
    state.read.mockResolvedValue({ saved_city: "Zagreb", saved_address: "Ilica 1, Zagreb" });
    const { result } = renderHook(useCustomerAddress, { wrapper: wrapper(true) });
    await waitFor(() => expect(result.current.address).toBe("Ilica 1, Zagreb"));
    expect(result.current.city).toBe("Zagreb");
  });
  it("preserves an explicitly selected address instead of replacing it", async () => {
    state.search = { city: "Split", address: "Marmontova 1, Split" };
    state.read.mockResolvedValue({ saved_city: "Zagreb", saved_address: "Ilica 1, Zagreb" });
    const { result } = renderHook(useCustomerAddress, { wrapper: wrapper(true) });
    await waitFor(() => expect(state.read).toHaveBeenCalled());
    expect(result.current.address).toBe("Marmontova 1, Split");
    expect(result.current.city).toBe("Split");
  });
  it("does not load an account address for a guest", () => {
    const { result } = renderHook(useCustomerAddress, { wrapper: wrapper(false) });
    expect(state.read).not.toHaveBeenCalled();
    expect(result.current.address).toBe("");
  });
});
