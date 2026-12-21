import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/_admin")({
  beforeLoad: async ({ context }) => {
    const { data: isAdmin, error } = await supabase.rpc("has_role", {
      _user_id: context.user.id,
      _role: "admin",
    });

    if (error || !isAdmin) {
      throw redirect({ to: "/prijava" });
    }
  },
  component: () => <Outlet />,
});
