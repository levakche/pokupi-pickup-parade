import { Link } from "@tanstack/react-router";
import { Home, ReceiptText, UserRound } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useCustomerSession } from "@/hooks/use-customer-session";

export function CustomerHeader({
  city,
  onCityChange,
}: {
  city?: string;
  onCityChange?: (city: string) => void;
}) {
  const isSignedIn = useCustomerSession();
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <BrandLogo />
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
            <Link to="/" className="transition-colors hover:text-foreground">
              Početna
            </Link>
            {isSignedIn ? (
              <Link to="/narudzbe" className="transition-colors hover:text-foreground">
                Narudžbe
              </Link>
            ) : null}
          </nav>
          <Button asChild className="rounded-xl px-4">
            {isSignedIn ? <Link to="/profil">Profil</Link> : <Link to="/auth">Prijava</Link>}
          </Button>
        </div>
      </div>
    </header>
  );
}

export function CustomerBottomNav({ active }: { active: "home" | "orders" | "profile" }) {
  const isSignedIn = useCustomerSession();
  const items = [
    { id: "home", label: "Početna", to: "/", icon: Home },
    { id: "orders", label: "Narudžbe", to: "/narudzbe", icon: ReceiptText },
    { id: "profile", label: "Profil", to: "/profil", icon: UserRound },
  ] as const;

  if (!isSignedIn) return null;

  return (
    <nav
      aria-label="Navigacija kupca"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === active;
          return (
            <Link
              key={item.id}
              to={item.to}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl text-[0.7rem] font-medium",
                isActive ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.8} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
