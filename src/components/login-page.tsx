import { Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck, ShoppingBag, Store } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";

const roles = [
  {
    title: "Kupac",
    description: "Pregledavaj restorane, naručuj i prati svoje narudžbe.",
    to: "/",
    icon: ShoppingBag,
    action: "Nastavi kao kupac",
  },
  {
    title: "Restoran",
    description: "Upravljaj jelovnikom, narudžbama, uvidom i isplatama.",
    to: "/restoran",
    icon: Store,
    action: "Otvori prostor restorana",
  },
  {
    title: "Admin",
    description: "Pregledaj sve restorane, provizije i status isplata.",
    to: "/auth",
    icon: ShieldCheck,
    action: "Prijavi se kao administrator",
  },
] as const;

export function LoginPage() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex h-20 max-w-6xl items-center px-4 sm:px-6">
        <BrandLogo />
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Probni prostori i administratorska prijava
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">
            Dobro došli u Pokupi.
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Kupac i restoran dostupni su kao probni prikazi. Administratorski prostor otvara se
            stvarnom prijavom.
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <article
                key={role.title}
                className="flex flex-col rounded-3xl border border-border/70 bg-card p-6 shadow-soft"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="mt-5 font-display text-2xl font-bold">{role.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {role.description}
                </p>
                {role.to === "/restoran" ? (
                  <Button asChild className="mt-6 h-11 justify-between rounded-2xl">
                    <Link to="/restoran" search={{ tab: "narudzbe" }}>
                      {role.action} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                ) : role.to === "/auth" ? (
                  <Button asChild className="mt-6 h-11 justify-between rounded-2xl">
                    <Link to="/auth">
                      {role.action} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                ) : (
                  <Button asChild className="mt-6 h-11 justify-between rounded-2xl">
                    <Link to="/">
                      {role.action} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                )}
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
