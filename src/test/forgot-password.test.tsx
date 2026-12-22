import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { ForgotPasswordPage } from "@/components/forgot-password-page";

const { resetPasswordForEmail } = vi.hoisted(() => ({ resetPasswordForEmail: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { resetPasswordForEmail } },
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));
afterEach(cleanup);
beforeEach(() => resetPasswordForEmail.mockReset());

describe("Forgotten password", () => {
  it("requests an email link to the page with the new password fields", async () => {
    resetPasswordForEmail.mockResolvedValue({ error: null });
    render(<ForgotPasswordPage />);
    fireEvent.change(screen.getByLabelText("E-adresa"), { target: { value: "owner@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Pošalji poveznicu" }));
    await waitFor(() =>
      expect(resetPasswordForEmail).toHaveBeenCalledWith("owner@example.com", {
        redirectTo: `${window.location.origin}/reset-password`,
      }),
    );
    expect(await screen.findByRole("status")).toHaveTextContent("Ako račun za tu e-adresu postoji");
  });

  it("keeps the email form available when sending fails", async () => {
    resetPasswordForEmail.mockResolvedValue({ error: { message: "Unavailable" } });
    render(<ForgotPasswordPage />);
    fireEvent.change(screen.getByLabelText("E-adresa"), { target: { value: "owner@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Pošalji poveznicu" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Poruku trenutno nije moguće poslati",
    );
    expect(screen.getByRole("button", { name: "Pošalji poveznicu" })).toBeEnabled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
