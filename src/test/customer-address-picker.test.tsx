import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CustomerAddressPicker } from "@/components/customer-address-picker";
const calls = vi.hoisted(() => ({ list: vi.fn(), save: vi.fn(), select: vi.fn(), prepare: vi.fn(), suggest: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/components/customer-preferences", () => ({ useCustomerPreferences: () => ({ t: (text: string) => text }) }));
vi.mock("@/lib/address-book.functions", () => ({ listCustomerAddresses: calls.list, saveAddressDetails: calls.save, selectCustomerAddress: calls.select, prepareCustomerAddress: calls.prepare }));
vi.mock("@/lib/location.functions", () => ({ suggestAddress: calls.suggest }));
const row = { id: "00000000-0000-4000-8000-000000000001", user_id: "00000000-0000-4000-8000-000000000002", address: "Ilica 13, Zagreb", city: "Zagreb", building_type: "apartment", floor: "2", door: "4", notes: "", label: "Dom", latitude: null, longitude: null, located_at: null, created_at: "2026-12-01T12:00:00Z" };
beforeEach(() => { calls.list.mockResolvedValue([row]); calls.select.mockResolvedValue(row); calls.save.mockResolvedValue(row); });
afterEach(() => { cleanup(); vi.clearAllMocks(); });
function setup() { const client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); const onSave = vi.fn(); render(<QueryClientProvider client={client}><CustomerAddressPicker address={row.address} onSave={onSave} /></QueryClientProvider>); return { client, onSave }; }
describe("Private address picker", () => {
 it("traži privolu prije pristupa lokaciji i omogućuje odustajanje", () => {
  const request = vi.fn();
  Object.defineProperty(navigator, "geolocation", { configurable: true, value: { getCurrentPosition: request } });
  setup();
  fireEvent.click(screen.getAllByRole("button", { name: /^Trenutačna lokacija$/ })[0]!);
  expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  expect(request).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Ne sada" }));
  expect(request).not.toHaveBeenCalled();
  expect(calls.prepare).not.toHaveBeenCalled();
 });
 it("nakon odbijanja daje uputu za dopuštenje bez spremanja adrese", async () => {
  const request = vi.fn((_success: unknown, fail: (cause: { code: number }) => void) => fail({ code: 1 }));
  Object.defineProperty(navigator, "geolocation", { configurable: true, value: { getCurrentPosition: request } });
  setup();
  fireEvent.click(screen.getAllByRole("button", { name: /^Trenutačna lokacija$/ })[0]!);
  fireEvent.click(screen.getByRole("button", { name: "Nastavi i dopusti lokaciju" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Pristup lokaciji je blokiran.");
  expect(request).toHaveBeenCalledWith(expect.any(Function), expect.any(Function), { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  expect(calls.prepare).not.toHaveBeenCalled();
  expect(calls.save).not.toHaveBeenCalled();
 });
 it("creates a new address from current location after leaving an edit", async () => {
  Object.defineProperty(navigator, "geolocation", { configurable: true, value: { getCurrentPosition: (success: (value: unknown) => void) => success({ coords: { latitude: 45.8, longitude: 15.9 } }) } });
  calls.prepare.mockResolvedValue({ address: "Vlaška 28, Zagreb", city: "Zagreb", latitude: 45.8, longitude: 15.9 });
  setup();
  fireEvent.click(await screen.findByRole("button", { name: "Uredi adresu: Dom" }));
  fireEvent.click(screen.getByRole("button", { name: "Natrag na adrese" }));
  fireEvent.click(screen.getByRole("button", { name: "Natrag na adrese" }));
  fireEvent.click(screen.getAllByRole("button", { name: /^Trenutačna lokacija$/ })[0]!);
  fireEvent.click(screen.getByRole("button", { name: "Nastavi i dopusti lokaciju" }));
  fireEvent.click(await screen.findByRole("button", { name: /^Kuća$/ }));
  fireEvent.click(screen.getByRole("button", { name: "Spremi adresu" }));
  await waitFor(() => expect(calls.save).toHaveBeenCalled());
  expect(calls.save.mock.calls[0]?.[0].data).toMatchObject({ address: "Vlaška 28, Zagreb", floor: "", door: "" });
  expect(calls.save.mock.calls[0]?.[0].data).not.toHaveProperty("id");
 });
 it("selects a saved address and shares it with Discover without another Google call", async () => {
  const { client, onSave } = setup();
  fireEvent.click(await screen.findByRole("button", { name: "Dom Ilica 13, Zagreb" }));
  await waitFor(() => expect(onSave).toHaveBeenCalledWith("Zagreb", "Ilica 13, Zagreb"));
  expect(client.getQueryData(["saved-address"])).toEqual({ saved_city: "Zagreb", saved_address: "Ilica 13, Zagreb" });
  expect(calls.prepare).not.toHaveBeenCalled();
 });
 it("edits details without replacing a different address", async () => {
  const { onSave } = setup();
  fireEvent.click(await screen.findByRole("button", { name: "Uredi adresu: Dom" }));
  fireEvent.change(screen.getByLabelText("Kat"), { target: { value: "3" } });
  fireEvent.change(screen.getByLabelText("Naziv adrese"), { target: { value: "Posao" } });
  fireEvent.click(screen.getByRole("button", { name: "Spremi adresu" }));
  await waitFor(() => expect(calls.save).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ id: row.id, floor: "3", door: "4", label: "Posao" }) }), expect.anything()));
  await waitFor(() => expect(onSave).toHaveBeenCalledWith("Zagreb", "Ilica 13, Zagreb"));
 });
});
