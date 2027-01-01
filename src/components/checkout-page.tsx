import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { loadStripe } from "@stripe/stripe-js";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Bike, Check, ChevronDown, ChevronLeft, ChevronRight, CreditCard, MapPin, NotebookPen, SquarePen, Smartphone, Store } from "lucide-react";

import { EmptyCart, roundButtonClass, useGoBack } from "@/components/cart-page";
import { cartActionClass } from "@/components/cart-bar";
import { useCustomerPreferences } from "@/components/customer-preferences";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/hooks/use-cart";
import { useCustomerAddress } from "@/hooks/use-customer-address";
import { useCustomerSession } from "@/hooks/use-customer-session";
import { orderTotals, productCountLabel, type Cart, type OrderMode } from "@/lib/cart";
import { createCartTestPayment } from "@/lib/cart-payments.functions";
import { placeOrder } from "@/lib/orders.functions";
import { publicPaymentError } from "@/lib/payment-methods";
import { formatPrice } from "@/lib/demo-data";
import { cardExpiry, walletNames, type Wallet } from "@/lib/payment-methods";
import { useDeviceWallet } from "@/hooks/use-device-wallet";
import { listPaymentMethods } from "@/lib/payment-methods.functions";
import { cn } from "@/lib/utils";

const rowClass = "grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-5 text-left focus-visible:outline-2 focus-visible:outline-ring";
const WALLET = "wallet";

type Confirmation = { code: string; restaurant: string; mode: OrderMode; payment: string; total: string };
type PaymentChoice = { kind: "card"; label: string } | { kind: Wallet; sessionId: string };

export function CheckoutPage() {
  const { t, language } = useCustomerPreferences();
  const router = useRouter();
  const signedIn = useCustomerSession();
  const { cart, details, ready, clear } = useCart();
  const { address } = useCustomerAddress();
  const goBack = useGoBack(() => void router.navigate({ to: "/kosarica", replace: true }));
  const [mode, setMode] = useState<OrderMode>("pickup");
  const [orderOpen, setOrderOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState("");
  const [guest, setGuest] = useState({ firstName: "", lastName: "", address: "", email: "" });
  const [paying, setPaying] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const queryClient = useQueryClient();
  const place = useServerFn(placeOrder);

  const confirmationDialog = (
    <Dialog open={confirmation !== null} onOpenChange={(open) => !open && setConfirmation(null)}>
      {confirmation && (
        <DialogContent className="max-w-md rounded-3xl p-6 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-8" aria-hidden="true" />
          </div>
          <DialogHeader className="text-center sm:text-center">
            <DialogTitle className="font-display text-3xl">{t("Narudžba je zaprimljena")}</DialogTitle>
            <DialogDescription>{t("Prati je u Narudžbama pod „U tijeku”.")}</DialogDescription>
          </DialogHeader>
          <dl className="space-y-2 rounded-3xl bg-secondary p-5 text-left text-sm">
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("Narudžba")}</dt><dd className="font-bold">{confirmation.code}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("Restoran")}</dt><dd className="font-semibold">{confirmation.restaurant}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("Način preuzimanja")}</dt><dd className="font-semibold">{t(confirmation.mode === "delivery" ? "Dostava" : "Prikup u restoranu")}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("Odabrani način plaćanja")}</dt><dd className="font-semibold">{confirmation.payment}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("Ukupno")}</dt><dd className="font-bold tabular-nums">{confirmation.total}</dd></div>
          </dl>
          <Button asChild className="h-12 w-full rounded-full text-base font-bold"><Link to="/narudzbe" search={{ tab: "progress" }}>{t("Prati narudžbu")}</Link></Button>
        </DialogContent>
      )}
    </Dialog>
  );

  const header = (
    <header className="mx-auto max-w-3xl px-5 pt-5">
      <button type="button" onClick={goBack} aria-label={t("Nazad")} className={roundButtonClass}>
        <ChevronLeft className="size-6" aria-hidden="true" />
      </button>
    </header>
  );

  if (!ready) return <div className="min-h-screen bg-background">{header}<p role="status" className="mx-auto max-w-3xl px-5 py-10 text-muted-foreground">{t("Učitavam košaricu…")}</p></div>;
  if (!details) return <div className="min-h-screen bg-background">{header}<main><EmptyCart /></main>{confirmationDialog}</div>;

  const { restaurant } = details;
  const totals = orderTotals(details, mode);
  const total = formatPrice(totals.totalCents / 100);
  const needsAddress = totals.mode === "delivery" && !address;
  const option = (value: OrderMode, icon: typeof Store, title: string, detail: string, price: string, disabled = false) => {
    const Icon = icon;
    const selected = totals.mode === value;
    return (
      <label className={cn("grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border-2 px-4 py-4", selected ? "border-foreground" : "border-border", disabled && "cursor-not-allowed opacity-50")}>
        <RadioGroupItem value={value} disabled={disabled} className="sr-only" />
        <Icon className="size-5 text-primary" aria-hidden="true" />
        <span className="min-w-0"><span className="block font-bold">{title}</span><span className="block truncate text-sm text-muted-foreground">{detail}</span></span>
        <span className="text-sm font-bold tabular-nums">{price}</span>
      </label>
    );
  };

  return (
    <div className="min-h-screen bg-background pb-32">
      {header}
      <main className="mx-auto max-w-3xl px-5">
        <h1 className="pt-6 font-display text-4xl font-bold">{t("Naplata")}</h1>

        {!signedIn && (
          <section aria-labelledby="guest-details-title" className="mt-7 border-b border-border pb-7">
            <h2 id="guest-details-title" className="text-2xl font-bold">{language === "en" ? "Your details" : "Tvoji podaci"}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {([
                ["firstName", language === "en" ? "First name" : "Ime", "given-name", "text"],
                ["lastName", language === "en" ? "Last name" : "Prezime", "family-name", "text"],
                ["address", language === "en" ? "Address" : "Adresa", "street-address", "text"],
                ["email", language === "en" ? "Email address" : "E-adresa", "email", "email"],
              ] as const).map(([key, label, autocomplete, type]) => (
                <div key={key}>
                  <label htmlFor={`guest-${key}`} className="mb-2 block text-sm font-semibold">{label}</label>
                  <Input id={`guest-${key}`} name={key} type={type} autoComplete={autocomplete} value={guest[key]} maxLength={key === "email" ? 254 : key === "address" ? 200 : 80} onChange={(event) => setGuest((current) => ({ ...current, [key]: event.target.value }))} className="h-12 rounded-2xl bg-card" />
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{language === "en" ? "Guest ordering is not available yet. These details are not sent or saved; completing an order currently requires sign-in." : "Naručivanje bez prijave još nije dostupno. Ovi podaci se ne šalju niti spremaju; za dovršetak narudžbe trenutačno je potrebna prijava."}</p>
          </section>
        )}

        <section className="mt-4 border-b border-border">
          <button type="button" aria-expanded={orderOpen} onClick={() => setOrderOpen((open) => !open)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-5 text-left focus-visible:outline-2 focus-visible:outline-ring">
            <span className="min-w-0"><span className="block text-lg font-semibold">{t("Tvoja narudžba")}</span><span className="block truncate text-muted-foreground">{details.count} {productCountLabel(details.count, language)} <strong className="text-foreground">{restaurant.name}</strong></span></span>
            <ChevronDown className={cn("size-6 transition-transform", orderOpen && "rotate-180")} aria-hidden="true" />
          </button>
          {orderOpen && (
            <ul className="space-y-3 pb-5 text-sm">
              {details.lines.map((line) => (
                <li key={line.key} className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3">
                  <span className="font-bold tabular-nums">{line.quantity}×</span>
                  <span className="min-w-0">{line.item.name}{line.addons.length > 0 && <span className="block text-muted-foreground">{line.addons.map((addon) => addon.name).join(", ")}</span>}</span>
                  <span className="font-semibold tabular-nums">{formatPrice(line.totalCents / 100)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border-b border-border">
          <button type="button" aria-expanded={noteOpen} onClick={() => setNoteOpen((open) => !open)} className={rowClass}>
            <NotebookPen className="size-6" aria-hidden="true" />
            <span className="min-w-0"><span className="block text-lg font-semibold">{t("Napomena za restoran?")}</span>{!noteOpen && note.trim() && <span className="block truncate text-sm text-muted-foreground">{note}</span>}</span>
            <ChevronRight className={cn("size-6 transition-transform", noteOpen && "rotate-90")} aria-hidden="true" />
          </button>
          {noteOpen && (
            <div className="pb-5">
              <label htmlFor="order-note" className="sr-only">{t("Napomena za restoran?")}</label>
              <Textarea id="order-note" value={note} onChange={(event) => setNote(event.target.value)} maxLength={300} rows={3} placeholder={t("Npr. bez luka, alergija na orašaste plodove")} className="rounded-2xl bg-card text-base" />
            </div>
          )}
        </section>

        <section aria-labelledby="fulfilment-title" className="pt-8">
          <h2 id="fulfilment-title" className="font-display text-2xl font-bold">{t("Način preuzimanja")}</h2>
          <RadioGroup value={totals.mode} onValueChange={(value) => setMode(value === "delivery" ? "delivery" : "pickup")} aria-labelledby="fulfilment-title" className="mt-4 grid gap-3">
            {option("pickup", Store, t("Prikup u restoranu"), restaurant.prepTime, t("Besplatno"))}
            {option("delivery", Bike, t("Dostava"), restaurant.delivery ? t("Dostavlja restoran") : t("Nije dostupno u ovom restoranu"), restaurant.delivery ? `+${formatPrice(restaurant.deliveryFee)}` : "", !restaurant.delivery)}
          </RadioGroup>

          {totals.mode === "pickup" ? (
            <div className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 py-5">
              <MapPin className="size-6" aria-hidden="true" />
              <p className="min-w-0"><span className="block text-sm text-muted-foreground">{t("Preuzimaš na adresi")}</span><span className="block font-semibold">{restaurant.address}</span></p>
            </div>
          ) : (
            <div className="mt-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-5">
              <MapPin className="size-6" aria-hidden="true" />
              <p className="min-w-0"><span className="block text-sm text-muted-foreground">{t("Adresa dostave")}</span><span className="block font-semibold">{address || t("Adresa dostave još nije odabrana.")}</span></p>
              {signedIn && <Link to="/profil" search={{ view: "addresses" }} aria-label={t("Promijeni adresu dostave")} className={roundButtonClass}><SquarePen className="size-5" aria-hidden="true" /></Link>}
            </div>
          )}
        </section>

        <dl className="space-y-2 border-t border-border py-6">
          <div className="flex justify-between text-muted-foreground"><dt>{t("Međuzbroj")}</dt><dd className="tabular-nums">{formatPrice(details.subtotalCents / 100)}</dd></div>
          <div className="flex justify-between text-muted-foreground"><dt>{t("Dostava")}</dt><dd className="tabular-nums">{totals.deliveryCents ? formatPrice(totals.deliveryCents / 100) : t("Besplatno")}</dd></div>
          <div className="flex justify-between pt-2 text-lg font-bold"><dt>{t("Ukupno")}</dt><dd className="tabular-nums">{total}</dd></div>
        </dl>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto max-w-3xl px-5 py-4">
          {needsAddress && <p role="status" className="mb-3 text-sm text-muted-foreground">{t("Za dostavu najprije odaberi adresu.")}</p>}
          {signedIn ? (
            <button type="button" disabled={needsAddress} onClick={() => setPaying(true)} className={`${cartActionClass} w-full`}>{t("Plati i naruči")} · {total}</button>
          ) : (
            <Link to="/auth" className={`${cartActionClass} w-full`}>{t("Prijavi se za plaćanje")}</Link>
          )}
        </div>
      </div>

      <PaymentSheet open={paying} onOpenChange={setPaying} total={total} cart={cart} mode={totals.mode} onConfirm={async (payment) => {
        const result = await place({ data: { cart, mode: totals.mode, payment, ...(note.trim() && { note }), ...(totals.mode === "delivery" && address && { address }) } });
        if ("error" in result) throw new Error(t(result.error));
        setConfirmation({ code: result.code, restaurant: restaurant.name, mode: totals.mode, payment: payment.kind === "card" ? payment.label : walletNames[payment.kind], total });
        setPaying(false);
        clear();
        void queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
      }} />
      {confirmationDialog}
    </div>
  );
}

const paymentToken: string | undefined = import.meta.env["VITE_PAYMENTS_CLIENT_TOKEN"];

// Apple's payment window exists only in Safari on an Apple device with a card in Wallet.
function applePayReady() {
  const session = (window as { ApplePaySession?: { canMakePayments?: () => boolean } }).ApplePaySession;
  try { return Boolean(session?.canMakePayments?.()); } catch { return false; }
}

function PaymentSheet({ open, onOpenChange, total, cart, mode, onConfirm }: { open: boolean; onOpenChange: (open: boolean) => void; total: string; cart: Cart; mode: OrderMode; onConfirm: (payment: PaymentChoice) => Promise<void> }) {
  const { t, language } = useCustomerPreferences();
  const createPayment = useServerFn(createCartTestPayment);
  const [checkout, setCheckout] = useState<{ clientSecret: string; sessionId: string; stripe: ReturnType<typeof loadStripe> } | null>(null);
  const wallet = useDeviceWallet();
  const apple = wallet === "apple_pay";
  const applePay = useMutation({ mutationFn: async () => {
    if (!paymentToken?.startsWith("pk_test_")) throw new Error(t(apple ? "Plaćanje Apple Payem uključit će se sa stvarnom ponudom restorana." : "Plaćanje Google Payem uključit će se sa stvarnom ponudom restorana."));
    if (apple && !applePayReady()) throw new Error(t("Apple Pay se otvara samo u Safariju na iPhoneu, iPadu ili Macu s karticom u Walletu. Otvori pregled u zasebnoj kartici Safarija i pokušaj ponovno."));
    const result = await createPayment({ data: { requestId: crypto.randomUUID(), language: language === "en" ? "en" : "hr", mode, cart } });
    if ("error" in result) throw new Error(publicPaymentError(result.error));
    setCheckout({ ...result, stripe: loadStripe(paymentToken) });
  } });
  const verify = useMutation({ mutationFn: async (payment: PaymentChoice) => { await onConfirm(payment); setCheckout(null); } });
  const close = (next: boolean) => { if (!next) { setCheckout(null); applePay.reset(); verify.reset(); } onOpenChange(next); };
  const list = useServerFn(listPaymentMethods);
  const [choice, setChoice] = useState("");
  const methods = useQuery({ queryKey: ["payment-methods"], enabled: open, staleTime: 60_000, retry: false, queryFn: async () => {
    const result = await list();
    if ("error" in result) throw new Error(result.error);
    return result;
  } });
  const cards = methods.data?.cards ?? [];
  const selected = choice || cards[0]?.id || "";
  const cardLabel = (last4: string) => `${t("Kartica završava na")} ${last4}`;
  const chosenCard = cards.find((card) => card.id === selected);
  const paymentLabel = selected === WALLET && wallet ? walletNames[wallet] : chosenCard ? chosenCard.nickname || cardLabel(chosenCard.last4) : "";
  const methodRow = (value: string, icon: typeof CreditCard, title: string, detail?: string) => {
    const Icon = icon;
    return (
      <label key={value} className="grid min-h-18 cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-border py-4">
        <Icon className="size-7 text-primary" aria-hidden="true" />
        <span className="min-w-0"><span className="block truncate text-lg font-medium">{title}</span>{detail && <span className="block text-sm capitalize text-muted-foreground">{detail}</span>}</span>
        <RadioGroupItem value={value} aria-label={title} className="size-6" />
      </label>
    );
  };

  return (
    <Sheet open={open} onOpenChange={close}>
      <SheetContent side="bottom" className="mx-auto max-h-[90dvh] max-w-3xl overflow-y-auto rounded-t-3xl px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-8">
        <SheetTitle className="pr-12 font-display text-3xl font-bold">{t("Odaberi način plaćanja")}</SheetTitle>
        <SheetDescription className="sr-only">{t("Odaberi način plaćanja za ovu narudžbu.")}</SheetDescription>
        {checkout ? (
          <div className="mt-4 space-y-4">
            <p role="note" className="rounded-2xl bg-secondary p-4 text-sm text-secondary-foreground">{t(apple ? "Dodirni gumb Apple Pay na vrhu obrasca." : "Dodirni gumb Google Pay na vrhu obrasca.")}</p>
            <EmbeddedCheckoutProvider stripe={checkout.stripe} options={{ clientSecret: checkout.clientSecret, onComplete: () => verify.mutate({ kind: wallet ?? "google_pay", sessionId: checkout.sessionId }) }}><EmbeddedCheckout /></EmbeddedCheckoutProvider>
            <Button variant="outline" disabled={verify.isPending} onClick={() => verify.mutate({ kind: wallet ?? "google_pay", sessionId: checkout.sessionId })}>{t("Provjeri status plaćanja")}</Button>
            {verify.error && <p role="alert" className="text-sm text-destructive">{verify.error.message}</p>}
          </div>
        ) : (<>
        {methods.isPending ? (
          <p role="status" className="py-8 text-muted-foreground">{t("Učitavam načine plaćanja…")}</p>
        ) : methods.error ? (
          <div className="space-y-4 py-8"><p role="alert">{t("Načine plaćanja nije moguće učitati.")}</p><Button variant="outline" onClick={() => void methods.refetch()}>{t("Pokušaj ponovno")}</Button></div>
        ) : (
          <RadioGroup value={selected} onValueChange={setChoice} aria-label={t("Odaberi način plaćanja")} className="mt-4 block">
            {cards.map((card) => methodRow(card.id, CreditCard, card.nickname || cardLabel(card.last4), `${card.nickname ? `${card.brand} •••• ${card.last4} · ` : `${card.brand} · `}${cardExpiry(card)}`))}
            {wallet && methodRow(WALLET, Smartphone, walletNames[wallet])}
          </RadioGroup>
        )}
        <Link to="/profil" search={{ view: "payment-card" }} className={rowClass}>
          <CreditCard className="size-7" aria-hidden="true" />
          <span className="text-lg font-medium">{t("Dodaj novu karticu")}</span>
          <ChevronRight className="size-6 text-muted-foreground" aria-hidden="true" />
        </Link>
        <button type="button" disabled={!paymentLabel || applePay.isPending || verify.isPending} onClick={() => (selected === WALLET ? applePay.mutate() : verify.mutate({ kind: "card", label: paymentLabel }))} className={`${cartActionClass} mt-4 w-full`}>{verify.isPending ? t("Spremam narudžbu…") : applePay.isPending ? t("Otvaram plaćanje…") : selected === WALLET ? `${t(apple ? "Plati Apple Payem" : "Plati Google Payem")} · ${total}` : `${t("Potvrdi narudžbu")} · ${total}`}</button>
        {(applePay.error ?? verify.error) && <p role="alert" className="mt-3 text-sm text-destructive">{(applePay.error ?? verify.error)?.message}</p>}

        </>)}
      </SheetContent>
    </Sheet>
  );
}
