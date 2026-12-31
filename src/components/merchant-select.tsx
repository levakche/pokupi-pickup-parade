import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { CatalogOption } from "@/lib/merchant-profile";
export function MerchantSelect({
  label,
  options,
  value,
  onChange,
  multiple = false,
  disabled = false,
}: {
  label: string;
  options: CatalogOption[];
  value: string[];
  onChange: (ids: string[]) => void;
  multiple?: boolean;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const available = options.filter((o) => o.active || value.includes(o.id));
  return (
    <div className="min-w-0">
      <p className="mb-2 text-sm font-medium">{label}</p>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            role="combobox"
            aria-label={label}
            aria-expanded={open}
            variant="outline"
            disabled={disabled}
            className="h-auto min-h-11 w-full justify-between gap-2 whitespace-normal text-left font-normal"
          >
            <span>
              {value.length
                ? options
                    .filter((o) => value.includes(o.id))
                    .map((o) => o.name + (!o.active ? " (neaktivno)" : ""))
                    .join(", ")
                : "Odaberi…"}
            </span>
            <ChevronsUpDown className="size-4 shrink-0" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[min(90vw,360px)] p-0" align="start">
          <Command>
            <CommandInput aria-label={`Pretraži: ${label}`} placeholder="Pretraži opcije…" />
            <CommandList>
              <CommandEmpty>Nema opcija.</CommandEmpty>
              {available.map((o) => (
                <CommandItem
                  key={o.id}
                  value={o.name}
                  onSelect={() => {
                    onChange(
                      multiple
                        ? value.includes(o.id)
                          ? value.filter((v) => v !== o.id)
                          : [...value, o.id]
                        : [o.id],
                    );
                    if (!multiple) setOpen(false);
                  }}
                >
                  <Check className={value.includes(o.id) ? "size-4" : "size-4 opacity-0"} />
                  {o.name}
                  {!o.active ? " (neaktivno)" : ""}
                </CommandItem>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {multiple && value.length > 0 && (
        <Button type="button" variant="ghost" size="sm" onClick={() => onChange([])}>
          Očisti odabir: {label}
        </Button>
      )}
    </div>
  );
}
