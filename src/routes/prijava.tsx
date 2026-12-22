import { createFileRoute, redirect } from "@tanstack/react-router";

// The old role-picker page is gone; all sign-in goes through /auth.
export const Route = createFileRoute("/prijava")({
  beforeLoad: () => {
    throw redirect({ to: "/auth", statusCode: 301 });
  },
});
