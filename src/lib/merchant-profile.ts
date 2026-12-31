import { z } from "zod";
import { validOib } from "./partnership";
import type { Restaurant } from "./demo-data";
export const catalogKinds = [
  "restaurant_type",
  "cuisine",
  "food",
  "dietary",
  "price",
  "payment",
  "country",
  "city",
] as const;
export type CatalogKind = (typeof catalogKinds)[number];
export const catalogLabels: Record<CatalogKind, string> = {
  restaurant_type: "Vrste restorana",
  cuisine: "Kuhinje",
  food: "Kategorije hrane",
  dietary: "Prehrambene opcije",
  price: "Cjenovni razredi",
  payment: "Načini plaćanja",
  country: "Države",
  city: "Gradovi",
};
export const optionSchema = z.object({
  id: z.string(),
  kind: z.enum(catalogKinds),
  name: z.string(),
  parent_id: z.string().nullable(),
  active: z.boolean(),
});
export type CatalogOption = z.infer<typeof optionSchema>;
export const weekdays = [
  "Ponedjeljak",
  "Utorak",
  "Srijeda",
  "Četvrtak",
  "Petak",
  "Subota",
  "Nedjelja",
];
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Unesi ispravno vrijeme.");
export const daySchema = z
  .object({ open: z.boolean(), from: time, to: time })
  .refine((d) => !d.open || d.from < d.to, { message: "Zatvaranje mora biti nakon otvaranja." });
export const holidaySchema = z
  .object({
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine((d) => {
        const date = new Date(d);
        return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === d;
      }, "Datum nije ispravan."),
    open: z.boolean(),
    from: time,
    to: time,
  })
  .refine((d) => !d.open || d.from < d.to, "Provjeri radno vrijeme praznika.");
export type Hours = z.infer<typeof daySchema>;
export type Holiday = z.infer<typeof holidaySchema>;
export const merchantDataSchema = z
  .object({
    name: z.string().trim().min(2, "Unesi naziv restorana.").max(80),
    legal_name: z.string().trim().min(2, "Unesi pravni naziv.").max(150),
    business_oib: z.string().refine(validOib, "OIB nije ispravan."),
    postal_code: z.string().trim().min(2, "Unesi poštanski broj.").max(20),
    street_address: z.string().trim().min(2, "Unesi ulicu i kućni broj.").max(120),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    contact_email: z.email("Unesi ispravnu e-adresu.").max(254),
    phone: z.string().max(40),
    website: z
      .string()
      .max(500)
      .refine((v) => !v || /^https:\/\/[^\s]+$/.test(v), "Web-adresa mora početi s https://."),
    logo_path: z.string().max(250),
    cover_path: z.string().max(250),
    description: z.string().max(2000),
    pickup_available: z.boolean(),
    delivery_available: z.boolean(),
    minimum_order_cents: z.number().int().min(0).max(1000000),
    preparation_minutes: z.number().int().min(1).max(240),
    max_orders_per_slot: z.number().int().min(1).max(1000),
    opening_hours: z.array(daySchema).length(7),
    holiday_hours: z
      .array(holidaySchema)
      .max(50)
      .refine(
        (v) => new Set(v.map((d) => d.date)).size === v.length,
        "Datum praznika već postoji.",
      ),
    temporarily_closed: z.boolean(),
  })
  .refine((d) => d.pickup_available || d.delivery_available, {
    message: "Uključi barem jedan način naručivanja.",
  });
export type MerchantData = z.infer<typeof merchantDataSchema>;
export function validateSelections(
  options: CatalogOption[],
  ids: string[],
  previous: string[] = [],
): string | null {
  if (new Set(ids).size !== ids.length) return "Odabiri se ne smiju ponavljati.";
  const selected = ids.map((id) => options.find((o) => o.id === id));
  if (selected.some((o) => !o || (!o.active && !previous.includes(o.id))))
    return "Odabrana opcija više nije dostupna. Osvježi katalog.";
  for (const kind of ["restaurant_type", "country", "city", "price"])
    if (selected.filter((o) => o?.kind === kind).length !== 1)
      return "Odaberi vrstu restorana, državu, grad i cjenovni razred.";
  for (const kind of ["cuisine", "food", "payment"])
    if (!selected.some((o) => o?.kind === kind))
      return "Odaberi barem jednu kuhinju, kategoriju hrane i način plaćanja.";
  if (
    selected.find((o) => o?.kind === "city")?.parent_id !==
    selected.find((o) => o?.kind === "country")?.id
  )
    return "Grad mora pripadati odabranoj državi.";
  return null;
}
export function profileProgress(d: MerchantData, ids: string[], options: CatalogOption[]) {
  const checks = [
    !!d.name.trim(),
    !!d.legal_name.trim(),
    validOib(d.business_oib),
    !!d.postal_code.trim(),
    !!d.street_address.trim(),
    Number.isFinite(d.latitude) && Number.isFinite(d.longitude),
    z.email().safeParse(d.contact_email).success,
    ...["restaurant_type", "country", "city", "price", "cuisine", "food", "payment"].map((k) =>
      options.some((o) => o.kind === k && ids.includes(o.id)),
    ),
    d.pickup_available || d.delivery_available,
    d.opening_hours.length === 7 && d.opening_hours.every((h) => daySchema.safeParse(h).success),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
export type PublicMerchant = {
  id: string;
  name: string;
  address: string;
  cuisine: string;
  description: string;
  logo_path: string;
  cover_path: string;
  pickup_available: boolean;
  delivery_available: boolean;
  minimum_order_cents: number;
  preparation_minutes: number;
  temporarily_closed: boolean;
  profile_ready: boolean;
  opening_hours: unknown;
  holiday_hours: unknown;
  selections: { id: string; kind: string; name: string }[];
};
export function merchantOpen(p: PublicMerchant, now = new Date()) {
  if (p.temporarily_closed) return false;
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Zagreb",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const hhmm = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Zagreb",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Zagreb",
    weekday: "long",
  }).format(now);
  const index = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ].indexOf(weekday);
  const holidays = z.array(holidaySchema).safeParse(p.holiday_hours);
  const hours = z.array(daySchema).safeParse(p.opening_hours);
  const h = holidays.success ? holidays.data.find((h) => h.date === date) : undefined;
  const day = h ?? (hours.success ? hours.data[index] : undefined);
  return !!day?.open && hhmm >= day.from && hhmm < day.to;
}
export function mergeMerchantOffer(
  bundled: Restaurant[],
  profiles: PublicMerchant[],
): Restaurant[] {
  const live = profiles.filter((p) => p.profile_ready);
  return [
    ...bundled.map((r) => {
      const p = live.find((p) => p.id === r.id);
      return p
        ? {
            ...r,
            name: p.name,
            address: p.address,
            cuisine: p.selections
              .filter((o) => o.kind === "cuisine")
              .map((o) => o.name)
              .join(", "),
            description: p.description || r.description,
            categories: p.selections
              .filter((o) => o.kind === "food")
              .flatMap((o) => [
                o.name,
                ...({
                  "food-pizza": ["Pizza"],
                  "food-burgeri": ["Burgeri"],
                  "food-azijska": ["Azijska"],
                  "food-zdravo": ["Zdravo"],
                  "food-pekara": ["Pekara"],
                  "food-kava": ["Kava"],
                }[o.id] ?? []),
              ]),
            delivery: p.delivery_available,
            prepTime: `${p.preparation_minutes} min`,
            open: merchantOpen(p),
          }
        : r;
    }),
    ...live
      .filter((p) => !bundled.some((r) => r.id === p.id))
      .map((p) => ({
        id: p.id,
        name: p.name,
        cuisine: p.selections
          .filter((o) => o.kind === "cuisine")
          .map((o) => o.name)
          .join(", "),
        categories: p.selections
          .filter((o) => o.kind === "food")
          .flatMap((o) => [
            o.name,
            ...({
              "food-pizza": ["Pizza"],
              "food-burgeri": ["Burgeri"],
              "food-azijska": ["Azijska"],
              "food-zdravo": ["Zdravo"],
              "food-pekara": ["Pekara"],
              "food-kava": ["Kava"],
            }[o.id] ?? []),
          ]),
        address: p.address,
        description: p.description,
        image: "",
        distance: "",
        prepTime: `${p.preparation_minutes} min`,
        open: merchantOpen(p),
        delivery: p.delivery_available,
        deliveryFee: 0,
        menu: [],
      })),
  ];
}
export function filterMerchantOffer(
  rows: Restaurant[],
  profiles: PublicMerchant[],
  filters: {
    cuisine?: string | undefined;
    food?: string | undefined;
    dietary?: string | undefined;
    mode?: string | undefined;
    type?: string | undefined;
  },
) {
  return rows.filter((r) => {
    const p = profiles.find((p) => p.id === r.id && p.profile_ready);
    return ["cuisine", "food", "dietary", "mode", "type"].every((kind) => {
      const id = filters[kind as keyof typeof filters];
      return (
        !id ||
        id === "all" ||
        (kind === "mode"
          ? p
            ? id === "pickup"
              ? p.pickup_available
              : p.delivery_available
            : id === "pickup" || r.delivery
          : !!p?.selections.some(
              (o) => o.kind === (kind === "type" ? "restaurant_type" : kind) && o.id === id,
            ))
      );
    });
  });
}

export function merchantOrderingError(
  p: PublicMerchant | undefined,
  mode: string,
  subtotal: number,
  payment?: string,
  now = new Date(),
): string | null {
  if (!p) return "Restoran trenutačno ne prima narudžbe.";
  if (!p.profile_ready) return null;
  if (!merchantOpen(p, now)) return "Restoran trenutačno ne prima narudžbe.";
  if ((mode === "pickup" && !p.pickup_available) || (mode === "delivery" && !p.delivery_available))
    return "Odabrani način naručivanja nije dostupan.";
  if (subtotal < p.minimum_order_cents)
    return `Minimalna narudžba iznosi ${(p.minimum_order_cents / 100).toFixed(2)} EUR.`;
  const id =
    payment === "card"
      ? "payment-card"
      : payment === "apple_pay"
        ? "payment-apple"
        : payment === "google_pay"
          ? "payment-google"
          : null;
  if (id && !p.selections.some((o) => o.kind === "payment" && o.id === id))
    return "Odabrani način plaćanja nije dostupan u restoranu.";
  return null;
}

export function merchantSlotStart(date: Date): number {
  return Math.floor(date.getTime() / (30 * 60 * 1000)) * (30 * 60 * 1000);
}
