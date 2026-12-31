import { useCustomerPreferences } from "./customer-preferences";
import { MerchantSelect } from "./merchant-select";
import { useMerchantCatalog } from "@/hooks/use-merchant-offer";
import type { CatalogKind } from "@/lib/merchant-profile";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
export type OfferFilters = {
  cuisine?: string | undefined;
  food?: string | undefined;
  dietary?: string | undefined;
  mode?: string | undefined;
  type?: string | undefined;
};
export function MerchantOfferFilters({
  value,
  onChange,
}: {
  value: OfferFilters;
  onChange: (value: OfferFilters) => void;
}) {
  const catalog = useMerchantCatalog();
  const { language } = useCustomerPreferences();
  const en = language === "en";
  const labels = {
    cuisine: en ? "Cuisine" : "Kuhinja",
    food: en ? "Food category" : "Kategorija hrane",
    dietary: en ? "Dietary options" : "Prehrambene opcije",
    type: en ? "Restaurant type" : "Vrsta restorana",
  };
  const kinds: Record<keyof typeof labels, CatalogKind> = {
    cuisine: "cuisine",
    food: "food",
    dietary: "dietary",
    type: "restaurant_type",
  };
  if (catalog.error)
    return (
      <p role="alert">
        {en ? "Filters could not be loaded." : "Filtre nije moguće učitati."}
        <button type="button" onClick={() => void catalog.refetch()}>
          {en ? "Retry" : "Pokušaj ponovno"}
        </button>
      </p>
    );
  return (
    <div className="grid gap-3 px-5 py-4 sm:grid-cols-2 lg:grid-cols-5">
      {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
        <div key={k}>
          <MerchantSelect
            label={labels[k]}
            options={(catalog.data ?? []).filter((o) => o.kind === kinds[k] && o.active)}
            value={value[k] ? [value[k]!] : []}
            onChange={(v) => onChange({ ...value, [k]: v[0] ?? "" })}
          />
          {value[k] && (
            <button
              type="button"
              aria-label={`${en ? "Clear" : "Očisti"}: ${labels[k]}`}
              className="mt-1 text-xs underline"
              onClick={() => onChange({ ...value, [k]: "" })}
            >
              {en ? "Clear" : "Očisti"}
            </button>
          )}
        </div>
      ))}
      <div>
        <p className="mb-2 text-sm font-medium">{en ? "Ordering mode" : "Način naručivanja"}</p>
        <Select
          value={value.mode || "all"}
          onValueChange={(mode) => onChange({ ...value, mode: mode === "all" ? "" : mode })}
        >
          <SelectTrigger
            aria-label={en ? "Ordering mode" : "Način naručivanja"}
            className="min-h-11"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{en ? "All" : "Sve"}</SelectItem>
            <SelectItem value="pickup">{en ? "Pickup" : "Preuzimanje"}</SelectItem>
            <SelectItem value="delivery">{en ? "Delivery" : "Dostava"}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
