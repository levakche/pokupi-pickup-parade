import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { CustomerSessionContext } from "@/hooks/use-customer-session";
import { CustomerPreferencesProvider, CustomerSettings, useCustomerPreferences } from "@/components/customer-preferences";
const state = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => state.read }));
vi.mock("@/lib/customer-preferences.functions", () => ({ readCustomerPreferences: vi.fn(), saveCustomerPreferences: vi.fn() }));
beforeAll(() => { Element.prototype.scrollIntoView = vi.fn(); });
afterEach(() => { cleanup(); state.read.mockReset(); });
function Labels() { const { t } = useCustomerPreferences(); return <p>{t("Postavke aplikacije")}</p>; }
function tree(signedIn: boolean, client: QueryClient) { return <QueryClientProvider client={client}><CustomerSessionContext.Provider value={signedIn}><CustomerPreferencesProvider><Labels /></CustomerPreferencesProvider></CustomerSessionContext.Provider></QueryClientProvider>; }
describe("Customer preferences", () => {
 it("saves the selected appearance while keeping the language", async () => {
  state.read.mockResolvedValue({ app_language: "hr", app_appearance: "light" });
  render(<QueryClientProvider client={new QueryClient()}><CustomerSettings /></QueryClientProvider>);
  const appearance = await screen.findByRole("combobox", { name: "Izgled" });
  fireEvent.keyDown(appearance, { key: "ArrowDown" });
  const dark = await screen.findByRole("option", { name: "Crni" });
  fireEvent.click(dark);
  await waitFor(() => expect(state.read).toHaveBeenCalledWith({ data: { app_language: "hr", app_appearance: "dark" } }, expect.objectContaining({ client: expect.any(QueryClient) })));
 });
 it("loads account language and neutral dark appearance", async () => {
  state.read.mockResolvedValue({ app_language: "en", app_appearance: "dark" });
  render(tree(true, new QueryClient()));
  await screen.findByText("App settings");
  await waitFor(() => expect(document.documentElement).toHaveClass("customer-dark"));
  expect(document.documentElement.lang).toBe("en");
 });
 it("does not expose account preferences after sign-out", async () => {
  state.read.mockResolvedValue({ app_language: "en", app_appearance: "dark" });
  const client = new QueryClient();
  const { rerender } = render(tree(true, client));
  await screen.findByText("App settings");
  rerender(tree(false, client));
  expect(screen.getByText("Postavke aplikacije")).toBeInTheDocument();
  await waitFor(() => expect(document.documentElement).not.toHaveClass("customer-dark"));
 });
});
