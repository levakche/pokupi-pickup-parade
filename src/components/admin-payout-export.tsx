import { useQuery } from "@tanstack/react-query";
import { Download, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { deliverFile } from "@/lib/download";
import { payoutFileName, payoutSheetRows } from "@/lib/payout-export";
import { isPeriodClosed, payoutSummary, periodEnd } from "@/lib/payouts";

export type PayoutExportInput = { restaurantId: string; period: string; grossCents: number; orders: number };

export async function preparePayoutExport(input: PayoutExportInput): Promise<Blob | null> {
  const { data, error } = await supabase.rpc("admin_period_orders", { p_restaurant_id: input.restaurantId, p_period_start: input.period, p_period_end: periodEnd(input.period) });
  if (error || !data) throw new Error("Narudžbe nije moguće učitati.");
  if (data.length === 0) return null;
  const { rate } = payoutSummary(input.grossCents, input.orders, isPeriodClosed(input.period, new Date()));
  const rows = payoutSheetRows(data.map((order) => ({ code: order.code, subtotalCents: order.subtotal_cents })), rate);
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const bold = (index: number) => index === 0 || index === rows.length - 1 ? { fontWeight: "bold" as const } : {};
  const blob = await writeXlsxFile(rows.map(([label, value], index) => [{ value: label, ...bold(index) }, typeof value === "number" ? { value, type: Number, format: "0.00", ...bold(index) } : { value, align: "right" as const, ...bold(index) }]), { columns: [{ width: 22 }, { width: 24 }], sheet: "Narudžbe" }).toBlob();
  if (!blob.size) throw new Error("Datoteka je prazna.");
  return blob;
}

export function AdminPayoutExport({ input, disabled = false }: { input: PayoutExportInput; disabled?: boolean }) {
  const file = useQuery({ queryKey: ["admin", "payout-export", input.restaurantId, input.period, input.grossCents, input.orders], queryFn: () => preparePayoutExport(input), retry: false, staleTime: 0, gcTime: 0 });
  const [deliveryError, setDeliveryError] = useState(false);
  const [delivering, setDelivering] = useState(false);
  const download = () => {
    if (!file.data || disabled || file.isFetching || delivering) return;
    setDeliveryError(false);
    setDelivering(true);
    void deliverFile(file.data, payoutFileName(input.restaurantId, input.period)).catch(() => setDeliveryError(true)).finally(() => setDelivering(false));
  };
  return <div className="grid gap-2 border-t border-border pt-4" aria-live="polite">
    <p className="text-sm font-semibold">Tablica narudžbi</p>
    {file.isFetching ? <p role="status" className="text-sm text-muted-foreground">Obrada je trenutačno u tijeku. Gumb za preuzimanje pojavit će se kada tablica bude spremna.</p>
      : file.isError ? <><p role="alert" className="text-sm text-destructive">Excel tablicu nije moguće izraditi. Pokušajte ponovno.</p><Button type="button" variant="outline" onClick={() => void file.refetch()}><RefreshCw className="h-4 w-4" /> Ponovno izradi tablicu</Button></>
      : file.data === null ? <p role="status" className="text-sm text-muted-foreground">U odabranom razdoblju restoran nema naplaćenih narudžbi. Excel tablica nije dostupna.</p>
      : file.data ? <><p role="status" className="text-sm text-muted-foreground">Excel tablica je spremna.</p><Button type="button" variant="outline" disabled={disabled || delivering} onClick={download}><Download className="h-4 w-4" /> {delivering ? "Preuzimanje…" : "Preuzmi Excel"}</Button></> : null}
    {disabled && <p className="text-xs text-muted-foreground">Spremite izmjene prometa prije preuzimanja.</p>}
    {deliveryError && <p role="alert" className="text-sm text-destructive">Preuzimanje nije uspjelo. Ponovno pritisnite Preuzmi Excel.</p>}
  </div>;
}