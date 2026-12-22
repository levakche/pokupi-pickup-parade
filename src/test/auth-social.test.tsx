import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { AuthPage } from "@/components/auth-page";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  getUser: vi.fn(),
  rpc: vi.fn(),
  signOut: vi.fn(),
  oauth: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mocks.navigate,
  Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getUser: mocks.getUser, signOut: mocks.signOut }, rpc: mocks.rpc },
}));
vi.mock("@/integrations/lovable", () => ({ lovable: { auth: { signInWithOAuth: mocks.oauth } } }));
afterEach(cleanup);
beforeEach(() => {
  vi.resetAllMocks();
  mocks.getUser.mockResolvedValue({ data: { user: null } });
  mocks.signOut.mockResolvedValue({ error: null });
});

describe("Social sign-in keeps administrator permissions", () => {
  it("opens Google on the public sign-in page, not a protected page", async () => {
    mocks.oauth.mockResolvedValue({ redirected: true });
    render(<AuthPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Nastavi s Googleom" }));
    await waitFor(() =>
      expect(mocks.oauth).toHaveBeenCalledWith("google", {
        redirect_uri: `${window.location.origin}/auth`,
      }),
    );
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("admits only a Google user with an administrator role", async () => {
    mocks.oauth.mockResolvedValue({ redirected: false });
    mocks.getUser
      .mockResolvedValueOnce({ data: { user: null } })
      .mockResolvedValue({ data: { user: { id: "admin-user" } } });
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    render(<AuthPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Nastavi s Googleom" }));
    await waitFor(() =>
      expect(mocks.navigate).toHaveBeenCalledWith({ to: "/admin", replace: true }),
    );
    expect(mocks.rpc).toHaveBeenCalledWith("has_role", { _user_id: "admin-user", _role: "admin" });
  });

  it("rejects a Google user without any assigned role", async () => {
    mocks.oauth.mockResolvedValue({ redirected: false });
    mocks.getUser
      .mockResolvedValueOnce({ data: { user: null } })
      .mockResolvedValue({ data: { user: { id: "customer-user" } } });
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    render(<AuthPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Nastavi s Googleom" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Ovaj račun nema dodijeljenu ulogu.",
    );
    expect(mocks.signOut).not.toHaveBeenCalled();
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("also rejects an account without a role after a full-page OAuth return", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: "customer-user" } } });
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    render(<AuthPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Ovaj račun nema dodijeljenu ulogu.",
    );
    expect(mocks.signOut).not.toHaveBeenCalled();
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("admits a customer without administrator access", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: "customer-user" } } });
    mocks.rpc.mockImplementation((_fn, args) =>
      Promise.resolve({ data: args._role === "customer", error: null }),
    );
    render(<AuthPage />);
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/", replace: true }));
    expect(mocks.signOut).not.toHaveBeenCalled();
  });

  it("allows retrying after Google returns an error", async () => {
    mocks.oauth.mockResolvedValue({ error: new Error("Cancelled") });
    render(<AuthPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Nastavi s Googleom" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Prijava Googleom nije uspjela.");
    expect(screen.getByRole("button", { name: "Nastavi s Googleom" })).toBeEnabled();
  });
});
