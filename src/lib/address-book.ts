import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
export type SavedCustomerAddress = Database["public"]["Tables"]["customer_addresses"]["Row"];
export const addressDetailsSchema = z.object({
  id: z.string().uuid().optional(), address: z.string().trim().min(4).max(180), city: z.string().trim().min(1).max(100),
  building_type: z.enum(["house", "apartment", "office", "other"]), floor: z.string().trim().max(30), door: z.string().trim().max(30), notes: z.string().trim().max(500), label: z.string().trim().min(1).max(60),
  latitude: z.number().min(-90).max(90).nullable(), longitude: z.number().min(-180).max(180).nullable(),
}).refine((data) => (data.latitude === null) === (data.longitude === null), { message: "Odaberi lokaciju na karti." });
export function freshAddressCoordinates(address: SavedCustomerAddress, now = Date.now()) {
  return address.located_at && now - Date.parse(address.located_at) < 30 * 86400000 && address.latitude !== null && address.longitude !== null
    ? { lat: address.latitude, lng: address.longitude } : null;
}
