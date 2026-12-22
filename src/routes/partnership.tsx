import { createFileRoute, redirect } from "@tanstack/react-router";
import { PartnershipPage } from "@/components/partnership-page";
import { supabase } from "@/integrations/supabase/client";

const description = "Postani Pokupi partner: ispuni prijavu za restoran i javit ćemo ti se.";

export const Route = createFileRoute("/partnership")({
  // Guests only: a signed-in visitor is sent back to the home page.
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/", replace: true });
  },
  head: () => ({
    meta: [
      { title: "Partnerstvo za restorane | Pokupi" },
      { name: "description", content: description },
      { property: "og:title", content: "Partnerstvo za restorane | Pokupi" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PartnershipPage,
});
