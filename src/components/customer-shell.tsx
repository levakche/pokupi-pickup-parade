import { Link } from "@tanstack/react-router";
import { Compass, Home, Menu, ReceiptText, UserRound } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useCustomerSession } from "@/hooks/use-customer-session";
import { useCustomerPreferences } from "@/components/customer-preferences";
import { useCustomerAddress } from "@/hooks/use-customer-address";

export function CustomerHeader({
  city,
  onCityChange,
  editorial = false,
}: {
  editorial?: boolean;
  city?: string;
  onCityChange?: (city: string) => void;
}) {
  const isSignedIn = useCustomerSession();
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <BrandLogo uploadedMark />
        <div className="flex items-center gap-2 sm:gap-4">
          {city && onCityChange ? (
            <Select value={city} onValueChange={onCityChange}>
              <SelectTrigger
                aria-label="Odaberi grad"
                className="h-10 w-[7.5rem] rounded-full border-border bg-card px-3 shadow-none sm:w-36"
              >
                <SelectValue>{city}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Zagreb">Zagreb</SelectItem>
                <SelectItem value="Split">Split</SelectItem>
                <SelectItem value="Rijeka">Rijeka</SelectItem>
              </SelectContent>
            </Select>
          ) : null}
          <nav className="hidden items-center gap-5 text-sm font-medium text-muted-foreground md:flex">
            {editorial ? (
              <>
                <Link to="/" hash="istrazi" className="hover:text-primary">
                  Istraži
                </Link>
                <Link to="/" hash="restorani" className="hover:text-primary">
                  Restorani
                </Link>
                <Link to="/" hash="kategorije" className="hover:text-primary">
                  Kategorije
                </Link>
                <Link to="/" hash="kolekcije" className="hover:text-primary">
                  Kolekcije
                </Link>
              </>
            ) : (
              <Link to="/" className="transition-colors hover:text-foreground">
                Početna
              </Link>
            )}
            {isSignedIn ? (
              <Link to="/narudzbe" className="transition-colors hover:text-foreground">
                Narudžbe
              </Link>
            ) : null}
          </nav>
          <Button asChild className={cn("px-4", editorial ? "rounded-sm" : "rounded-xl")}>
            {isSignedIn ? <Link to="/profil">Profil</Link> : <Link to="/auth">Prijava</Link>}
          </Button>
          {editorial && (
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Otvori izbornik"
                  className="md:hidden"
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetTitle>Pokupi</SheetTitle>
                <SheetDescription>Istraži lokalnu ponudu.</SheetDescription>
                <nav aria-label="Mobilni izbornik" className="mt-8 flex flex-col gap-2">
                  {[
                    { hash: "istrazi", label: "Istraži" },
                    { hash: "restorani", label: "Restorani" },
                    { hash: "kategorije", label: "Kategorije" },
                    { hash: "kolekcije", label: "Kolekcije" },
                  ].map((item) => (
                    <SheetClose asChild key={item.hash}>
                      <Link
                        to="/"
                        hash={item.hash}
                        className="border-b border-border py-4 text-lg font-semibold"
                      >
                        {item.label}
                      </Link>
                    </SheetClose>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          )}
        </div>
      </div>
    </header>
  );
}

export function CustomerBottomNav({ active }: { active: "home" | "discover" | "orders" | "profile" }) {
  const isSignedIn = useCustomerSession();
  const { t } = useCustomerPreferences();
  const { city, address } = useCustomerAddress();
  const items = [
    { id: "home", label: "Početna", to: "/", icon: Home },
    { id: "discover", label: "Otkrij", to: "/kategorija/$category", icon: Compass },
    { id: "orders", label: "Narudžbe", to: "/narudzbe", icon: ReceiptText },
    { id: "profile", label: "Profil", to: "/profil", icon: UserRound },
  ] as const;

  if (!isSignedIn) return null;

  return (
    <nav
      aria-label={t("Navigacija kupca")}
      className="fixed inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-3xl border border-border/60 bg-card/75 p-2 shadow-lg backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === active;
          return (
            <Link
              key={item.id}
              to={item.to}
              params={item.id === "discover" ? { category: "sve" } : {}}
              search={item.id === "discover" || item.id === "home" ? { city, address } : {}}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[0.7rem] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isActive ? "bg-primary/10 text-primary" : "text-foreground/75 hover:bg-secondary/60",
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.8} />
              {t(item.label)}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
