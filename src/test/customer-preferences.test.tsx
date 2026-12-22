import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { CustomerSessionContext } from "@/hooks/use-customer-session";
import { CustomerPreferencesProvider, CustomerSettings, useCustomerPreferences } from "@/components/customer-preferences";
const state = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => state.read }));
vi.mock("@/lib/customer-preferences.functions", () => ({ readCustomerPreferences: vi.fn(), saveCustomerPreferences: vi.fn() }));
vi.mock("@/lib/payment-methods.functions", () => ({ listPaymentMethods: vi.fn(), startCardSetup: vi.fn(), finishCardSetup: vi.fn(), removeSavedCard: vi.fn(), setApplePay: vi.fn() }));
vi.mock("@/lib/demo-payments.functions", () => ({ createDemoPayment: vi.fn(), verifyDemoPayment: vi.fn() }));
beforeAll(() => { Element.prototype.scrollIntoView = vi.fn(); });
afterEach(() => { cleanup(); state.read.mockReset(); });
function Labels() { const { t } = useCustomerPreferences(); return <p>{t("Postavke aplikacije")}</p>; }
function tree(signedIn: boolean, client: QueryClient) { return <QueryClientProvider client={client}><CustomerSessionContext.Provider value={signedIn}><CustomerPreferencesProvider><Labels /></CustomerPreferencesProvider></CustomerSessionContext.Provider></QueryClientProvider>; }
describe("Customer preferences", () => {
 it("saves the selected language without changing the dark appearance", async () => {
  state.read.mockResolvedValue({ app_language: "hr", app_appearance: "dark" });
  render(<QueryClientProvider client={new QueryClient()}><CustomerSessionContext.Provider value={true}><CustomerPreferencesProvider><CustomerSettings view="language" /></CustomerPreferencesProvider></CustomerSessionContext.Provider></QueryClientProvider>);
  await waitFor(() => expect(document.documentElement).toHaveClass("customer-dark"));
  fireEvent.click(await screen.findByRole("radio", { name: "English" }));
  await waitFor(() => expect(state.read).toHaveBeenCalledWith({ data: { app_language: "en", app_appearance: "dark" } }, expect.objectContaining({ client: expect.any(QueryClient) })));
 });
 it("saves the selected appearance while keeping the language", async () => {
  state.read.mockResolvedValue({ app_language: "hr", app_appearance: "light" });
  render(<QueryClientProvider client={new QueryClient()}><CustomerSettings view="appearance" /></QueryClientProvider>);
  const dark = await screen.findByRole("radio", { name: "Tamni izgled" });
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
