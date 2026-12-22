import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LegalPage } from "@/components/legal-page";

const state = vi.hoisted(() => ({ canGoBack: vi.fn(), back: vi.fn(), navigate: vi.fn(), language: "hr" }));
vi.mock("@tanstack/react-router", () => ({ useRouter: () => ({ history: state, navigate: state.navigate }), Link: ({ children }: { children: ReactNode }) => <span>{children}</span> }));
vi.mock("@/components/customer-preferences", () => ({ useCustomerPreferences: () => ({ t: (text: string) => state.language === "en" && text === "Nazad" ? "Back" : text }) }));
afterEach(() => { cleanup(); vi.clearAllMocks(); state.language = "hr"; });
describe("Legal page return", () => {
  it("returns through history instead of redirecting to sign-in", () => {
    state.canGoBack.mockReturnValue(true);
    render(<LegalPage kind="terms" />);
    fireEvent.click(screen.getByRole("button", { name: "Nazad" }));
    expect(state.back).toHaveBeenCalledOnce();
    expect(state.navigate).not.toHaveBeenCalled();
  });
  it("returns to home when opened without an earlier app page", () => {
    state.canGoBack.mockReturnValue(false);
    render(<LegalPage kind="privacy" />);
    fireEvent.click(screen.getByRole("button", { name: "Nazad" }));
    expect(state.navigate).toHaveBeenCalledWith({ to: "/", replace: true });
    expect(state.back).not.toHaveBeenCalled();
  });
  it("uses Back when English is selected", () => {
    state.language = "en";
    render(<LegalPage kind="cookies" />);
    expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
  });
});