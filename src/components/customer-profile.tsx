import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bell, ChevronRight, CircleHelp, LogIn, MapPin, UserRound } from "lucide-react";
import { toast } from "sonner";

import { CustomerBottomNav, CustomerHeader } from "@/components/customer-shell";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export function CustomerProfile() {
  const [notifications, setNotifications] = useState(true);

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <CustomerHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Tvoj profil
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold">Bok, Ana.</h1>
        <div className="mt-8 rounded-3xl border border-border/70 bg-card p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <UserRound className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Ana Horvat</h2>
              <p className="text-sm text-muted-foreground">ana.horvat@example.com</p>
              <span className="mt-2 inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                Probni korisnički profil
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-3xl border border-border/70 bg-card shadow-soft">
          <div className="flex items-center gap-4 border-b border-border p-5">
            <MapPin className="h-5 w-5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Zadani grad</p>
              <p className="text-sm text-muted-foreground">Zagreb</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-5">
            <Bell className="h-5 w-5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Obavijesti o narudžbi</p>
              <p className="text-sm text-muted-foreground">Primljeno, priprema se i spremno</p>
            </div>
            <Switch
              checked={notifications}
              onCheckedChange={(checked) => {
                setNotifications(checked);
                toast.success(checked ? "Obavijesti su uključene" : "Obavijesti su isključene");
              }}
              aria-label="Obavijesti o narudžbi"
            />
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <Button
            asChild
            variant="outline"
            className="h-14 w-full justify-between rounded-2xl bg-card px-5"
          >
            <Link to="/prijava">
              <span className="flex items-center gap-3">
                <LogIn className="h-5 w-5 text-primary" /> Promijeni probnu ulogu
              </span>
              <ChevronRight className="h-5 w-5" />
            </Link>
          </Button>
          <Button
            variant="outline"
            className="h-14 w-full justify-start gap-3 rounded-2xl bg-card px-5"
            onClick={() => toast.info("Pomoć će biti dostupna u sljedećoj verziji.")}
          >
            <CircleHelp className="h-5 w-5 text-primary" /> Pomoć i podrška
          </Button>
        </div>
      </main>
      <CustomerBottomNav active="profile" />
    </div>
  );
}
