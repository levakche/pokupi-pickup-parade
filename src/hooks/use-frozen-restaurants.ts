import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Ids of restaurants the admin has frozen; they are left out of the offer. Orders are refused on the server as well.
export function useFrozenRestaurants(): string[] {
  const { data } = useQuery({
    queryKey: ["frozen-restaurants"],
    staleTime: 60_000,
    queryFn: async () => {
      const { data: rows, error } = await supabase.from("restaurants").select("id").eq("is_frozen", true).limit(1000);
      if (error) throw new Error("Frozen restaurants unavailable");
      return rows.map((row) => row.id);
    },
  });
  return data ?? [];
}
