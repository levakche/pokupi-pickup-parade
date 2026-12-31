import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { restaurants } from "@/lib/demo-data";
import { mergeMerchantOffer, type PublicMerchant, optionSchema } from "@/lib/merchant-profile";
import { z } from "zod";
export function useMerchantCatalog() {
  return useQuery({
    queryKey: ["merchant-catalog"],
    staleTime: 30_000,
    queryFn: async () => {
      const result = await supabase
        .from("merchant_catalog_options")
        .select("id,kind,name,parent_id,active")
        .order("kind")
        .order("name")
        .order("id")
        .limit(1000);
      if (result.error) throw new Error("Katalog nije moguće učitati.");
      return z.array(optionSchema).parse(result.data);
    },
  });
}
export function useMerchantOffer() {
  const query = useQuery({
    queryKey: ["merchant-offer"],
    staleTime: 30_000,
    queryFn: async () => {
      const result = await supabase.rpc("public_merchant_profiles");
      if (result.error) throw new Error("Profile restorana nije moguće učitati.");
      return result.data.map((p) => ({
        ...p,
        selections: z
          .array(z.object({ id: z.string(), kind: z.string(), name: z.string() }))
          .parse(p.selections),
      })) as PublicMerchant[];
    },
  });
  return {
    ...query,
    profiles: query.data ?? [],
    rows: mergeMerchantOffer(restaurants, query.data ?? []),
  };
}
