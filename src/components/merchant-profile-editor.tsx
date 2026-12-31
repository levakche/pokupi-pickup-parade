import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { getMerchantProfile, saveMerchantProfile } from "@/lib/merchant-profile.functions";
import { useMerchantCatalog } from "@/hooks/use-merchant-offer";
import {
  catalogLabels,
  merchantDataSchema,
  profileProgress,
  validateSelections,
  weekdays,
  type CatalogKind,
  type CatalogOption,
  type MerchantData,
  daySchema,
  holidaySchema,
} from "@/lib/merchant-profile";
import { MerchantSelect } from "./merchant-select";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Progress } from "./ui/progress";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
type Row = Database["public"]["Tables"]["restaurants"]["Row"];
export function useOwnedRestaurants() {
  const read = useServerFn(getMerchantProfile);
  return useQuery({ queryKey: ["merchant-profile"], queryFn: () => read() });
}
export function MerchantProfileEditor() {
  const profile = useOwnedRestaurants();
  const catalog = useMerchantCatalog();
  const [selected, setSelected] = useState("");
  if (profile.isPending || catalog.isPending)
    return <p role="status">Učitavam profil i katalog…</p>;
  if (profile.error || catalog.error)
    return (
      <div role="alert">
        Profil nije moguće učitati.
        <Button
          variant="outline"
          onClick={() => {
            void profile.refetch();
            void catalog.refetch();
          }}
        >
          Pokušaj ponovno
        </Button>
      </div>
    );
  const row =
    profile.data.restaurants.find((r) => r.id === selected) ?? profile.data.restaurants[0];
  if (!row)
    return (
      <p role="status">
        Ovom računu još nije dodijeljen restoran. Admin mora povezati restoran s računom.
      </p>
    );
  return (
    <div>
      {profile.data.restaurants.length > 1 && (
        <Select value={row.id} onValueChange={setSelected}>
          <SelectTrigger aria-label="Odaberi svoj restoran">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {profile.data.restaurants.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <ProfileForm
        key={row.id}
        row={row}
        options={catalog.data}
        savedIds={profile.data.selections
          .filter((s) => s.restaurant_id === row.id)
          .map((s) => s.option_id)}
      />
    </div>
  );
}
function initialData(row: Row): MerchantData {
  return {
    name: row.name,
    legal_name: row.legal_name,
    business_oib: row.business_oib,
    postal_code: row.postal_code,
    street_address: row.street_address || row.address.split(",")[0] || "",
    latitude: row.latitude ?? NaN,
    longitude: row.longitude ?? NaN,
    contact_email: row.contact_email ?? "",
    phone: row.phone,
    website: row.website,
    logo_path: row.logo_path,
    cover_path: row.cover_path,
    description: row.description,
    pickup_available: row.pickup_available,
    delivery_available: row.delivery_available,
    minimum_order_cents: row.minimum_order_cents,
    preparation_minutes: row.preparation_minutes,
    max_orders_per_slot: row.max_orders_per_slot,
    opening_hours:
      Array.isArray(row.opening_hours) && row.opening_hours.length === 7
        ? row.opening_hours.map((d) => daySchema.parse(d))
        : weekdays.map(() => ({ open: false, from: "09:00", to: "22:00" })),
    holiday_hours: Array.isArray(row.holiday_hours)
      ? row.holiday_hours.map((d) => holidaySchema.parse(d))
      : [],
    temporarily_closed: row.temporarily_closed,
  };
}
function ProfileForm({
  row,
  options,
  savedIds,
}: {
  row: Row;
  options: CatalogOption[];
  savedIds: string[];
}) {
  const [data, setData] = useState(() => initialData(row));
  const [ids, setIds] = useState(savedIds);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState(false);
  const client = useQueryClient();
  const save = useServerFn(saveMerchantProfile);
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: (result) => {
      if ("error" in result) {
        setError(result.error);
        return;
      }
      setError("");
      setDirty(false);
      toast.success("Profil restorana je spremljen.");
      for (const key of ["merchant-profile", "merchant-offer", "admin", "merchant-images"])
        void client.invalidateQueries({ queryKey: [key] });
    },
    onError: () => setError("Spremanje nije uspjelo. Pokušaj ponovno."),
  });
  function update<K extends keyof MerchantData>(key: K, value: MerchantData[K]) {
    setData((d) => ({ ...d, [key]: value }));
    setDirty(true);
  }
  function select(kind: CatalogKind, value: string[]) {
    setDirty(true);
    setIds((current) => [
      ...current.filter((id) => {
        const k = options.find((o) => o.id === id)?.kind;
        return k !== kind && (kind !== "country" || k !== "city");
      }),
      ...value,
    ]);
  }
  const country = options.find((o) => o.kind === "country" && ids.includes(o.id));
  const progress = profileProgress(data, ids, options);
  async function upload(file: File | undefined, key: "logo_path" | "cover_path") {
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setError("Odaberi JPG, PNG ili WebP do 5 MB.");
      return;
    }
    setUploading(true);
    setError("");
    const ext = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
    const path = `${row.id}/${crypto.randomUUID()}.${ext}`;
    try {
      const r = await supabase.storage
        .from("restaurant-branding")
        .upload(path, file, { upsert: false, contentType: file.type });
      if (r.error) throw r.error;
      update(key, path);
      toast.success("Slika je učitana. Spremi profil za objavu.");
    } catch {
      setError("Sliku nije moguće učitati. Pokušaj ponovno.");
    } finally {
      setUploading(false);
    }
  }
  function field(key: keyof MerchantData, label: string, type = "text", required = false) {
    return (
      <div className="min-w-0" key={key}>
        <Label htmlFor={`merchant-${key}`}>
          {label}
          {required ? " *" : ""}
        </Label>
        <Input
          id={`merchant-${key}`}
          type={type}
          required={required}
          value={
            typeof data[key] === "number"
              ? Number.isFinite(data[key])
                ? String(data[key])
                : ""
              : String(data[key])
          }
          step={type === "number" ? "any" : undefined}
          onChange={(e) => {
            if (
              ["latitude", "longitude", "preparation_minutes", "max_orders_per_slot"].includes(key)
            )
              update(key, e.target.value === "" ? NaN : Number(e.target.value));
            else update(key, e.target.value as never);
          }}
          className="mt-2"
        />
      </div>
    );
  }
  function picker(kind: CatalogKind, multiple = false) {
    return (
      <MerchantSelect
        key={kind}
        label={catalogLabels[kind]}
        multiple={multiple}
        options={options.filter(
          (o) =>
            o.kind === kind &&
            (kind !== "city" ||
              (o.parent_id === country?.id && (country?.active || ids.includes(o.id)))),
        )}
        value={ids.filter((id) => options.some((o) => o.id === id && o.kind === kind))}
        onChange={(v) => select(kind, v)}
        disabled={kind === "city" && !country}
      />
    );
  }
  return (
    <form
      className="max-w-5xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = merchantDataSchema.safeParse(data);
        if (!parsed.success) {
          setError(parsed.error.issues[0]?.message ?? "Provjeri podatke.");
          return;
        }
        const selectionError = validateSelections(options, ids, savedIds);
        if (selectionError) {
          setError(selectionError);
          return;
        }
        setError("");
        mutation.mutate({ data: { id: row.id, profile: parsed.data, optionIds: ids } });
      }}
    >
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex justify-between gap-4">
          <h2 className="text-xl font-bold">Profil restorana</h2>
          <span className="text-sm font-semibold">Popunjenost {progress}%</span>
        </div>
        <Progress className="mt-3" value={progress} />
        <p className="mt-3 text-sm text-muted-foreground">
          {dirty
            ? "Imaš nespremljene promjene."
            : row.profile_ready
              ? "Spremljeni profil koristi se u ponudi kupcima."
              : "Dopuni obavezne podatke i odabire za objavu profila."}{" "}
          Oznaka * označava obavezna polja.
        </p>
      </div>
      <Section title="Osnovni podaci">
        <div className="grid gap-5 sm:grid-cols-2">
          {field("name", "Naziv restorana", "text", true)}
          {field("legal_name", "Pravni naziv poslovnog subjekta", "text", true)}
          {field("business_oib", "OIB", "text", true)}
          {picker("restaurant_type")}
          {picker("country")}
          {picker("city")}
          {field("postal_code", "Poštanski broj", "text", true)}
          {field("street_address", "Ulica i kućni broj", "text", true)}
          {field("latitude", "Geografska širina", "number", true)}
          {field("longitude", "Geografska dužina", "number", true)}
        </div>
      </Section>
      <Section title="Klasifikacija restorana">
        <div className="grid gap-5 sm:grid-cols-2">
          {picker("cuisine", true)}
          {picker("food", true)}
          {picker("dietary", true)}
          {picker("price")}
        </div>
      </Section>
      <Section title="Kontakt i izgled">
        <div className="grid gap-5 sm:grid-cols-2">
          {field("contact_email", "Kontakt e-adresa", "email", true)}
          {field("phone", "Broj telefona", "tel")}
          {field("website", "Web-stranica (https://)")}
          <div className="sm:col-span-2">
            <Label htmlFor="merchant-description">Opis restorana</Label>
            <Textarea
              id="merchant-description"
              value={data.description}
              maxLength={2000}
              onChange={(e) => update("description", e.target.value)}
              className="mt-2"
            />
          </div>
          {(["logo_path", "cover_path"] as const).map((key) => (
            <div key={key}>
              <Label htmlFor={`upload-${key}`}>
                {key === "logo_path" ? "Logo restorana" : "Naslovna slika"}
              </Label>
              <Input
                id={`upload-${key}`}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={uploading}
                onChange={(e) => void upload(e.target.files?.[0], key)}
                className="mt-2"
              />
              <p className="mt-2 text-xs text-muted-foreground">JPG, PNG ili WebP · do 5 MB</p>
              {data[key] && (
                <>
                  <PrivateImage path={data[key]} />
                  <Button variant="ghost" type="button" onClick={() => update(key, "")}>
                    Ukloni sliku iz profila
                  </Button>
                </>
              )}
            </div>
          ))}
        </div>
        {uploading && <p role="status">Učitavam sliku…</p>}
      </Section>
      <Section title="Postavke naručivanja">
        <div className="grid gap-5 sm:grid-cols-2">
          {(["pickup_available", "delivery_available"] as const).map((k) => (
            <div
              key={k}
              className="flex items-center justify-between gap-3 rounded-lg border border-border p-4"
            >
              <span>{k === "pickup_available" ? "Preuzimanje" : "Vlastita dostava"}</span>
              <Switch
                aria-label={k === "pickup_available" ? "Dostupno preuzimanje" : "Dostupna dostava"}
                checked={data[k]}
                onCheckedChange={(v) => update(k, v)}
              />
            </div>
          ))}
          <div>
            <Label htmlFor="merchant-minimum">Minimalna narudžba (EUR)</Label>
            <Input
              id="merchant-minimum"
              type="number"
              min="0"
              step="0.01"
              value={data.minimum_order_cents / 100}
              onChange={(e) =>
                update("minimum_order_cents", Math.round(Number(e.target.value) * 100))
              }
              className="mt-2"
            />
          </div>
          {field("preparation_minutes", "Priprema (minute)", "number", true)}
          {field("max_orders_per_slot", "Kapacitet po 30 minuta (narudžbe)", "number", true)}
          {picker("payment", true)}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Načini plaćanja u profilu ne uključuju automatski nove platne integracije. Najveći broj
          stvarnih narudžbi provjerava se pri zaprimanju, po terminima od 30 minuta.
        </p>
      </Section>
      <Section title="Radno vrijeme">
        <div className="space-y-3">
          {data.opening_hours.map((day, i) => (
            <div
              key={weekdays[i]}
              className="grid gap-3 border-b border-border pb-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">{weekdays[i]}</span>
                <Switch
                  aria-label={`Otvoreno: ${weekdays[i]}`}
                  checked={day.open}
                  onCheckedChange={(open) =>
                    update(
                      "opening_hours",
                      data.opening_hours.map((d, j) => (j === i ? { ...d, open } : d)),
                    )
                  }
                />
              </div>
              {(["from", "to"] as const).map((k) => (
                <Input
                  key={k}
                  type="time"
                  aria-label={`${k === "from" ? "Otvaranje" : "Zatvaranje"}: ${weekdays[i]}`}
                  value={day[k]}
                  disabled={!day.open}
                  onChange={(e) =>
                    update(
                      "opening_hours",
                      data.opening_hours.map((d, j) =>
                        j === i ? { ...d, [k]: e.target.value } : d,
                      ),
                    )
                  }
                  className="min-w-0"
                />
              ))}
            </div>
          ))}
        </div>
        <div className="mt-6 flex items-center justify-between gap-3">
          <Label htmlFor="temporary-closed">Privremeno zatvoreno</Label>
          <Switch
            id="temporary-closed"
            checked={data.temporarily_closed}
            onCheckedChange={(v) => update("temporarily_closed", v)}
          />
        </div>
        <h3 className="mt-6 font-bold">Praznici i posebno radno vrijeme</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Iznimka za datum ima prednost pred tjednim rasporedom.
        </p>
        {data.holiday_hours.map((h, i) => (
          <div
            key={i}
            className="mt-4 grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-2"
          >
            <Input
              type="date"
              aria-label={`Datum iznimke ${i + 1}`}
              value={h.date}
              onChange={(e) =>
                update(
                  "holiday_hours",
                  data.holiday_hours.map((d, j) => (j === i ? { ...d, date: e.target.value } : d)),
                )
              }
            />
            <div className="flex items-center justify-between gap-3">
              <span>{h.open ? "Otvoreno" : "Zatvoreno"}</span>
              <Switch
                aria-label={`Otvoreno na praznik ${i + 1}`}
                checked={h.open}
                onCheckedChange={(open) =>
                  update(
                    "holiday_hours",
                    data.holiday_hours.map((d, j) => (j === i ? { ...d, open } : d)),
                  )
                }
              />
            </div>
            {(["from", "to"] as const).map((k) => (
              <Input
                key={k}
                type="time"
                disabled={!h.open}
                aria-label={`${k === "from" ? "Otvaranje" : "Zatvaranje"} iznimke ${i + 1}`}
                value={h[k]}
                onChange={(e) =>
                  update(
                    "holiday_hours",
                    data.holiday_hours.map((d, j) => (j === i ? { ...d, [k]: e.target.value } : d)),
                  )
                }
              />
            ))}
            <Button
              variant="outline"
              type="button"
              onClick={() =>
                update(
                  "holiday_hours",
                  data.holiday_hours.filter((_, j) => j !== i),
                )
              }
            >
              Ukloni iznimku {i + 1}
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          disabled={data.holiday_hours.length >= 50}
          onClick={() =>
            update("holiday_hours", [
              ...data.holiday_hours,
              { date: "", open: false, from: "09:00", to: "22:00" },
            ])
          }
        >
          Dodaj iznimku
        </Button>
      </Section>
      <div className="sticky bottom-0 z-20 rounded-xl border border-border bg-card p-4">
        {error && (
          <p role="alert" className="mb-3 text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {dirty ? "Nespremljene promjene" : "Podaci profila"}
          </p>
          <Button type="submit" disabled={mutation.isPending || uploading}>
            {mutation.isPending ? "Spremam profil…" : "Spremi profil"}
          </Button>
        </div>
      </div>
    </form>
  );
}
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <h2 className="mb-5 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}
function PrivateImage({ path }: { path: string }) {
  const image = useQuery({
    queryKey: ["merchant-images", path],
    queryFn: async () => {
      const r = await supabase.storage.from("restaurant-branding").createSignedUrl(path, 300);
      if (r.error) throw r.error;
      return r.data.signedUrl;
    },
    staleTime: 240_000,
  });
  return image.data ? (
    <img
      src={image.data}
      alt="Pregled slike restorana"
      width={320}
      height={180}
      loading="lazy"
      className="mt-3 h-32 w-full rounded-lg object-contain"
    />
  ) : image.error ? (
    <p role="alert">Pregled slike nije dostupan.</p>
  ) : (
    <p role="status">Učitavam pregled…</p>
  );
}
