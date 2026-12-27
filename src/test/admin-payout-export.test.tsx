import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminPayoutExport, preparePayoutExport } from "@/components/admin-payout-export";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), write: vi.fn(), deliver: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: mocks.rpc } }));
vi.mock("write-excel-file/browser", () => ({ default: mocks.write }));
vi.mock("@/lib/download", () => ({ deliverFile: mocks.deliver }));
const input = { restaurantId: "restoran-1", period: "2026-12-01", grossCents: 1000, orders: 1 };
const blob = new Blob(["xlsx"]);
function mount(value = input) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><AdminPayoutExport input={value} /></QueryClientProvider>);
}
beforeEach(() => {
  vi.resetAllMocks();
  mocks.rpc.mockResolvedValue({ data: [{ code: "PK-123", subtotal_cents: 1000 }], error: null });
  mocks.write.mockReturnValue({ toBlob: async () => blob });
  mocks.deliver.mockResolvedValue(undefined);
});
afterEach(cleanup);
describe("Priprema i preuzimanje admin Excela", () => {
  it("ne nudi preuzimanje dok se datoteka obrađuje i ne preuzima automatski", async () => {
    let resolve!: (value: { data: { code: string; subtotal_cents: number }[]; error: null }) => void;
    mocks.rpc.mockReturnValue(new Promise((done) => { resolve = done; }));
    mount();
    expect(screen.getByRole("status")).toHaveTextContent("Obrada je trenutačno u tijeku");
    expect(screen.queryByRole("button", { name: "Preuzmi Excel" })).not.toBeInTheDocument();
    await act(async () => { resolve({ data: [{ code: "PK-123", subtotal_cents: 1000 }], error: null }); });
    await screen.findByRole("button", { name: "Preuzmi Excel" });
    expect(mocks.deliver).not.toHaveBeenCalled();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Preuzmi Excel" })); });
    expect(mocks.deliver).toHaveBeenCalledExactlyOnceWith(blob, "pokupi-restoran-1-2026-12-01-do-15.xlsx");
  });
  it("prazno razdoblje ne nudi nefunkcionalno preuzimanje", async () => {
    mocks.rpc.mockResolvedValue({ data: [], error: null });
    mount();
    await screen.findByText(/restoran nema naplaćenih narudžbi/);
    expect(screen.queryByRole("button", { name: "Preuzmi Excel" })).not.toBeInTheDocument();
    expect(mocks.write).not.toHaveBeenCalled();
  });
  it("pogreška generiranja omogućuje ponovni pokušaj", async () => {
    mocks.write.mockImplementationOnce(() => { throw new Error("failed"); });
    mount();
    await screen.findByRole("alert");
    expect(screen.queryByRole("button", { name: "Preuzmi Excel" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ponovno izradi tablicu" }));
    await screen.findByRole("button", { name: "Preuzmi Excel" });
    expect(mocks.rpc).toHaveBeenCalledTimes(2);
  });
  it("druga polovica veljače traži narudžbe samo do 28. dana", async () => {
    await preparePayoutExport({ ...input, period: "2027-02-16" });
    expect(mocks.rpc).toHaveBeenCalledWith("admin_period_orders", { p_restaurant_id: "restoran-1", p_period_start: "2027-02-16", p_period_end: "2027-02-28" });
  });
  it("promjena razdoblja ne nudi prethodnu datoteku", async () => {
    const view = mount();
    await screen.findByRole("button", { name: "Preuzmi Excel" });
    mocks.rpc.mockResolvedValue({ data: [], error: null });
    const client = new QueryClient();
    view.rerender(<QueryClientProvider client={client}><AdminPayoutExport input={{ ...input, period: "2026-12-16" }} /></QueryClientProvider>);
    await screen.findByText(/restoran nema naplaćenih narudžbi/);
    expect(screen.queryByRole("button", { name: "Preuzmi Excel" })).not.toBeInTheDocument();
  });
  it("neuspjelo preuzimanje omogućuje ponovni klik", async () => {
    mocks.deliver.mockRejectedValueOnce(new Error("download failed"));
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Preuzmi Excel" }));
    await screen.findByRole("alert");
    await waitFor(() => expect(screen.getByRole("button", { name: "Preuzmi Excel" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Preuzmi Excel" }));
    await waitFor(() => expect(mocks.deliver).toHaveBeenCalledTimes(2));
  });
});