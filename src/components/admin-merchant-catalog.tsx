import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useMerchantCatalog } from "@/hooks/use-merchant-offer";
import {
  catalogKinds,
  catalogLabels,
  type CatalogKind,
  type CatalogOption,
} from "@/lib/merchant-profile";
import { saveCatalogOption } from "@/lib/merchant-profile.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MerchantSelect } from "./merchant-select";
export function AdminMerchantCatalog() {
  const catalog = useMerchantCatalog();
  const client = useQueryClient();
  const save = useServerFn(saveCatalogOption);
  const [kind, setKind] = useState<CatalogKind>("restaurant_type");
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [parent, setParent] = useState<string[]>([]);
  const [editing, setEditing] = useState<CatalogOption | null>(null);
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: (r) => {
      if ("error" in r) {
        toast.error(r.error);
        return;
      }
      toast.success("Katalog je spremljen.");
      setName("");
      setEditing(null);
      void client.invalidateQueries({ queryKey: ["merchant-catalog"] });
      void client.invalidateQueries({ queryKey: ["merchant-offer"] });
    },
    onError: () => toast.error("Spremanje nije uspjelo."),
  });
  const options = catalog.data ?? [];
  return (
    <section>
      <h1 className="text-3xl font-bold">Katalog restorana</h1>
      <p className="mt-2 text-muted-foreground">
        Središnje opcije za sve profile. Deaktivacija čuva postojeće odabire, ali sprječava nove.
      </p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <Select
            value={kind}
            onValueChange={(v) => {
              setKind(v as CatalogKind);
              setEditing(null);
              setName("");
              setParent([]);
            }}
          >
            <SelectTrigger aria-label="Vrsta kataloga">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {catalogKinds.map((k) => (
                <SelectItem key={k} value={k}>
                  {catalogLabels[k]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            aria-label="Pretraži katalog"
            placeholder="Pretraži katalog…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="mt-3"
          />
          {catalog.isPending ? (
            <p role="status" className="mt-5">
              Učitavam katalog…
            </p>
          ) : catalog.error ? (
            <div role="alert" className="mt-5">
              {catalog.error.message}
              <Button variant="outline" onClick={() => void catalog.refetch()}>
                Pokušaj ponovno
              </Button>
            </div>
          ) : (
            <ul className="mt-5 divide-y divide-border rounded-xl border border-border bg-card">
              {options
                .filter(
                  (o) =>
                    o.kind === kind &&
                    o.name.toLocaleLowerCase().includes(search.toLocaleLowerCase()),
                )
                .map((o) => (
                  <li
                    key={o.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold break-words">{o.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {o.active ? "Aktivno" : "Neaktivno"}
                        {o.parent_id
                          ? ` · ${options.find((c) => c.id === o.parent_id)?.name ?? ""}`
                          : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditing(o);
                          setName(o.name);
                          setParent(o.parent_id ? [o.parent_id] : []);
                        }}
                      >
                        Uredi: {o.name}
                      </Button>
                      <Switch
                        aria-label={`Aktivno: ${o.name}`}
                        checked={o.active}
                        disabled={mutation.isPending}
                        onCheckedChange={(active) => mutation.mutate({ data: { ...o, active } })}
                      />
                    </div>
                  </li>
                ))}
              {!options.some(
                (o) =>
                  o.kind === kind &&
                  o.name.toLocaleLowerCase().includes(search.toLocaleLowerCase()),
              ) && <li className="p-5 text-muted-foreground">Nema rezultata.</li>}
            </ul>
          )}
        </div>
        <form
          className="h-fit rounded-xl border border-border bg-card p-5"
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate({
              data: {
                ...(editing ? { id: editing.id } : {}),
                kind,
                name,
                parent_id: kind === "city" ? (parent[0] ?? null) : null,
                active: editing?.active ?? true,
              },
            });
          }}
        >
          <h2 className="mb-5 text-lg font-bold">{editing ? "Uredi opciju" : "Nova opcija"}</h2>
          <Label htmlFor="catalog-name">Naziv opcije</Label>
          <Input
            id="catalog-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={80}
            className="mt-2 mb-4"
          />
          {kind === "city" && (
            <MerchantSelect
              label="Država grada"
              value={parent}
              options={options.filter((o) => o.kind === "country")}
              onChange={setParent}
              disabled={!!editing}
            />
          )}
          <Button
            className="mt-5 w-full"
            disabled={mutation.isPending || !name.trim() || (kind === "city" && !parent.length)}
            type="submit"
          >
            {mutation.isPending ? "Spremam…" : "Spremi opciju"}
          </Button>
          {editing && (
            <Button
              type="button"
              variant="ghost"
              className="mt-2 w-full"
              onClick={() => {
                setEditing(null);
                setName("");
              }}
            >
              Odustani od uređivanja
            </Button>
          )}
        </form>
      </div>
    </section>
  );
}
