import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { CustomerSessionContext } from "@/hooks/use-customer-session";
import { CustomerBottomNav, CustomerHeader } from "@/components/customer-shell";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

afterEach(cleanup);

describe("Customer navigation", () => {
  it("does not offer role switching from the customer header", () => {
    render(<CustomerHeader />);
    expect(screen.getByRole("link", { name: "Prijava" })).toHaveAttribute("href", "/auth");
    expect(screen.queryByRole("link", { name: "Za restorane" })).not.toBeInTheDocument();
    expect(document.querySelector('a[href="/prijava"]')).toBeNull();
  });

  it("hides mobile navigation while signed out", () => {
    render(<CustomerBottomNav active="home" />);
    expect(screen.queryByRole("navigation", { name: "Navigacija kupca" })).not.toBeInTheDocument();
  });

  it("shows mobile navigation only while signed in and removes it on sign-out", () => {
    const { rerender } = render(
      <CustomerSessionContext.Provider value={true}>
        <CustomerBottomNav active="home" />
      </CustomerSessionContext.Provider>,
    );
    expect(screen.getByRole("navigation", { name: "Navigacija kupca" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Početna" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Narudžbe" })).toHaveAttribute("href", "/narudzbe");
    expect(screen.getByRole("link", { name: "Profil" })).toHaveAttribute("href", "/profil");
    rerender(
      <CustomerSessionContext.Provider value={false}>
        <CustomerBottomNav active="home" />
      </CustomerSessionContext.Provider>,
    );
    expect(screen.queryByRole("navigation", { name: "Navigacija kupca" })).not.toBeInTheDocument();
  });
});
