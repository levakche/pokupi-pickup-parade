import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, ChevronRight, MailOpen, MessagesSquare, NotebookTabs, ShoppingBag, X, ArrowLeft } from "lucide-react";
import { useCustomerPreferences } from "@/components/customer-preferences";
import { listMyOrders } from "@/lib/orders.functions";
import { orderDate } from "@/lib/orders";

export function CustomerHelp({ view }: { view: string }) {
  const { t, language } = useCustomerPreferences();
  const list = useServerFn(listMyOrders);
  const orders = useQuery({ queryKey: ["customer-orders"], queryFn: () => list(), retry: false, staleTime: 30_000 });
  const recent = orders.data?.[0];
  const detail = view !== "help";
  const cardClass = "flex min-h-24 w-full items-center gap-5 rounded-xl border border-foreground/50 bg-card px-5 py-6 text-left transition-colors hover:bg-secondary/50 focus-visible:outline-2 focus-visible:outline-ring sm:min-h-28";
  const iconClass = "size-11 shrink-0 text-primary sm:size-14";

  return <div className="min-h-dvh bg-background text-foreground">
    <header className="border-b border-border/60">
      <div className="mx-auto grid max-w-3xl grid-cols-[2.75rem_1fr_2.75rem] items-center gap-3 px-4 py-5 sm:px-8">
        <Link to="/profil" search={detail ? { view: "help" } : {}} aria-label={t(detail ? "Natrag na pomoć" : "Zatvori pomoć")} className="flex size-11 items-center justify-center rounded-full hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">{detail ? <ArrowLeft className="size-6" /> : <X className="size-7" />}</Link>
        <h1 className="text-center text-xl font-extrabold">{t(view === "help-other" ? "Nešto drugo" : view === "help-requests" ? "Moji zahtjevi" : "Centar za pomoć")}</h1>
      </div>
    </header>
    <main className="mx-auto max-w-3xl space-y-4 px-4 pb-12 pt-6 sm:space-y-5 sm:px-8 sm:pt-8">
      {view === "help" ? <>
        <h2 className="pb-1 text-xl font-bold sm:text-2xl">{t("Kako ti možemo pomoći?")}</h2>
        <section aria-label={t("Nedavne narudžbe")} className="flex items-start gap-5 rounded-xl border border-border bg-card px-5 py-6">
          <NotebookTabs aria-hidden="true" className={`${iconClass} mt-1`} />
          <div className="min-w-0 flex-1">
            {orders.isPending ? <p role="status">{t("Učitavam narudžbe…")}</p> : orders.isError ? <><p role="alert" className="text-sm text-destructive">{t("Narudžbe nije moguće učitati. Pokušaj ponovno.")}</p><button type="button" onClick={() => void orders.refetch()} className="mt-3 min-h-11 font-bold text-primary underline underline-offset-4">{t("Pokušaj ponovno")}</button></> : recent ? <>
              <p className="text-lg font-bold">{recent.restaurant}</p>
              <p className="mt-1 break-words text-sm text-muted-foreground">{recent.code} · {orderDate(recent.createdAt, language)}</p>
              <Link to="/narudzbe" search={recent.active ? { tab: "progress" } : { tab: "history", order: recent.code }} className="mt-3 inline-flex min-h-11 items-center gap-3 font-bold text-primary underline underline-offset-4">{t("Prikaži narudžbu")}<ArrowUpRight aria-hidden="true" className="size-5" /></Link>
            </> : <>
              <p className="text-lg font-bold leading-relaxed sm:text-xl">{t("Ovdje će se prikazati tvoje najnovije narudžbe.")}</p>
              <Link to="/" className="mt-3 inline-flex min-h-11 items-center gap-3 text-lg font-bold text-primary underline underline-offset-4">{t("Naruči nešto")}<ArrowUpRight aria-hidden="true" className="size-5" /></Link>
            </>}
          </div>
        </section>
        <Link to="/narudzbe" className={cardClass}><ShoppingBag aria-hidden="true" className={iconClass} /><span className="min-w-0 flex-1 text-lg font-bold">{t("Moje narudžbe")}</span><ChevronRight aria-hidden="true" className="size-6 shrink-0" /></Link>
        <Link to="/profil" search={{ view: "help-other" }} className={cardClass}><MessagesSquare aria-hidden="true" className={iconClass} /><span className="min-w-0 flex-1 text-lg font-bold">{t("Nešto drugo")}</span><ChevronRight aria-hidden="true" className="size-6 shrink-0" /></Link>
        <h2 className="pt-2 text-xl font-bold sm:text-2xl">{t("Praćenje zahtjeva")}</h2>
        <Link to="/profil" search={{ view: "help-requests" }} className={cardClass}><MailOpen aria-hidden="true" className={iconClass} /><span className="min-w-0 flex-1 text-lg font-bold">{t("Moji zahtjevi")}</span><ChevronRight aria-hidden="true" className="size-6 shrink-0" /></Link>
      </> : <section className="space-y-5 py-2">
        <h2 className="text-2xl font-bold">{t(view === "help-requests" ? "Zahtjevi poslani e-poštom" : "Kontaktiraj nas")}</h2>
        <p className="text-base leading-relaxed text-muted-foreground">{t(view === "help-requests" ? "Praćenje zahtjeva u aplikaciji još nije dostupno. Poslane poruke i odgovore možeš pronaći u svojoj e-pošti." : "Za pitanja o računu i Pokupiju pošalji nam e-poruku. Ako se pitanje odnosi na narudžbu, navedi njezin kod.")}</p>
        <a href="mailto:info@fluentmedia.net?subject=Pokupi%20-%20Pomo%C4%87" className="inline-flex min-h-12 items-center gap-3 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-ring"><MessagesSquare aria-hidden="true" className="size-5" />{t("Pošalji e-poruku")}</a>
        <p className="text-sm text-muted-foreground">info@fluentmedia.net</p>
        {view === "help-other" && <Link to="/uvjeti-koristenja" className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">{t("Uvjeti korištenja")}</Link>}
      </section>}
    </main>
  </div>;
}