import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/impressum")({
  beforeLoad: () => {
    throw redirect({ to: "/uvjeti-koristenja", statusCode: 301 });
  },
});
