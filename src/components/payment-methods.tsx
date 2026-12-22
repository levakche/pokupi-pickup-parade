import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { loadStripe, type Stripe as StripeJs, type StripeElementChangeEvent } from "@stripe/stripe-js";
import { CardCvcElement, CardExpiryElement, CardNumberElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { ChevronRight, CreditCard, FlaskConical, ShieldCheck, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { finishCardSetup, listPaymentMethods, removeSavedCard, setApplePay, startCardSetup } from "@/lib/payment-methods.functions";
import { cardExpiry, walletNames, type PaymentMethodsState, type Wallet } from "@/lib/payment-methods";
import { useDeviceWallet } from "@/hooks/use-device-wallet";

const token: string | undefined = import.meta.env["VITE_PAYMENTS_CLIENT_TOKEN"];
const isTest = Boolean(token?.startsWith("pk_test_"));
const configured = isTest || Boolean(token?.startsWith("pk_live_"));
const queryKey = ["payment-methods"];
const rowClass = "flex min-h-20 w-full items-center gap-4 py-5 text-left text-lg font-medium focus-visible:outline-2 focus-visible:outline-ring";
const headingClass = "border-b border-border pb-4 text-base font-bold text-muted-foreground";
const fieldClass = "flex min-h-14 items-center gap-3 rounded-xl border border-input bg-card px-4";

function useCopy(language: string) { return (hr: string, en: string) => (language === "en" ? en : hr); }

export function PaymentMethods({ view, language }: { view: string; language: string }) {
  const tr = useCopy(language);
  if (!configured) return <p role="alert" className="py-6">{tr("Plaćanja trenutačno nisu dostupna.", "Payments are currently unavailable.")}</p>;
  return view === "payment-card" ? <AddCard language={language} /> : <MethodList language={language} />;
}

function MethodList({ language }: { language: string }) {
  const tr = useCopy(language);
  const queryClient = useQueryClient();
  const list = useServerFn(listPaymentMethods);
  const remove = useServerFn(removeSavedCard);
  const applePay = useServerFn(setApplePay);
  const [editing, setEditing] = useState(false);
  const methods = useQuery({ queryKey, staleTime: 60_000, retry: false, queryFn: async () => {
    const result = await list();
    if ("error" in result) throw new Error(result.error);
    return result;
  } });
  const update = (change: (state: PaymentMethodsState) => PaymentMethodsState) => queryClient.setQueryData<PaymentMethodsState>(queryKey, (state) => change(state ?? { cards: [], applePay: false, googlePay: false }));
  const removeCard = useMutation({ mutationFn: async (id: string) => {
    const result = await remove({ data: { id } });
    if ("error" in result) throw new Error(result.error);
    update((state) => ({ ...state, cards: state.cards.filter((card) => card.id !== result.removed) }));
  } });
  const device = useDeviceWallet();
  const toggleWallet = useMutation({ mutationFn: async (change: { wallet: Wallet; enabled: boolean }) => {
    const result = await applePay({ data: change });
    if ("error" in result) throw new Error(result.error);
    update((state) => ({ ...state, [result.wallet === "apple_pay" ? "applePay" : "googlePay"]: result.enabled }));
  } });
  if (methods.isPending) return <p role="status" className="py-6">{tr("Učitavam načine plaćanja…", "Loading payment methods…")}</p>;
  if (methods.error) return <div className="space-y-4 py-6"><p role="alert">{tr("Načine plaćanja nije moguće učitati.", "Payment methods could not be loaded.")}</p><Button variant="outline" onClick={() => void methods.refetch()}>{tr("Pokušaj ponovno", "Try again")}</Button></div>;
  const { cards } = methods.data;
  const savedWallets = (["apple_pay", "google_pay"] as const).filter((wallet) => (wallet === "apple_pay" ? methods.data.applePay : methods.data.googlePay));
  const hasSaved = cards.length > 0 || savedWallets.length > 0;
  const busy = removeCard.isPending || toggleWallet.isPending;
  const error = removeCard.error ?? toggleWallet.error;
  const removeButton = (label: string, onClick: () => void) => <Button variant="outline" size="sm" disabled={busy} aria-label={label} onClick={onClick} className="shrink-0 rounded-full text-destructive">{tr("Ukloni", "Remove")}</Button>;
  return <div className="space-y-10 py-4">
    {hasSaved && <section aria-labelledby="saved-methods">
      <div className="flex items-end justify-between gap-3 border-b border-border pb-3">
        <h2 id="saved-methods" className="text-base font-bold text-muted-foreground">{tr("Spremljeni načini plaćanja", "Saved payment methods")}</h2>
        <Button variant="secondary" size="sm" className="rounded-full font-bold" aria-pressed={editing} onClick={() => setEditing((value) => !value)}>{editing ? tr("Gotovo", "Done") : tr("Uredi", "Edit")}</Button>
      </div>
      <ul>
        {cards.map((card) => <li key={card.id} className="flex min-h-20 items-center gap-4 py-4">
          <CreditCard className="size-7 shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0 flex-1"><p className="truncate text-lg font-medium">{card.nickname || `${tr("Kartica završava na", "Card ending in")} ${card.last4}`}</p><p className="text-sm capitalize text-muted-foreground">{card.nickname ? `${card.brand} •••• ${card.last4} · ` : `${card.brand} · `}{cardExpiry(card)}</p></div>
          {editing && removeButton(`${tr("Ukloni karticu", "Remove card")} ${card.last4}`, () => removeCard.mutate(card.id))}
        </li>)}
        {savedWallets.map((wallet) => <li key={wallet} className="flex min-h-20 items-center gap-4 py-4">
          <Smartphone className="size-7 shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0 flex-1"><p className="text-lg font-medium">{walletNames[wallet]}</p><p className="text-sm text-muted-foreground">{wallet === "apple_pay" ? tr("Potvrđuješ na svom Apple uređaju pri plaćanju.", "Confirmed on your Apple device when you pay.") : tr("Potvrđuješ na svom uređaju pri plaćanju.", "Confirmed on your device when you pay.")}</p></div>
          {editing && removeButton(`${tr("Ukloni", "Remove")} ${walletNames[wallet]}`, () => toggleWallet.mutate({ wallet, enabled: false }))}
        </li>)}
      </ul>
    </section>}
    <section aria-labelledby="add-method">
      <h2 id="add-method" className={headingClass}>{tr("Dodaj novi način plaćanja", "Add new payment method")}</h2>
      <Link to="/profil" search={{ view: "payment-card" }} className={rowClass}><CreditCard className="size-7 shrink-0" aria-hidden="true" /><span className="flex-1">{tr("Dodaj novu karticu", "Add new card")}</span><ChevronRight className="size-6 text-muted-foreground" aria-hidden="true" /></Link>
      {device && !savedWallets.includes(device) && <button type="button" disabled={busy} onClick={() => toggleWallet.mutate({ wallet: device, enabled: true })} className={rowClass}><Smartphone className="size-7 shrink-0" aria-hidden="true" /><span className="flex-1">{tr("Dodaj", "Add")} {walletNames[device]}<span className="block text-sm font-normal text-muted-foreground">{device === "apple_pay" ? tr("Dostupno na Apple uređajima", "Available on Apple devices") : tr("Dostupno na Android uređajima i u Chromeu", "Available on Android devices and in Chrome")}</span></span><ChevronRight className="size-6 text-muted-foreground" aria-hidden="true" /></button>}
      {isTest && <Link to="/profil" search={{ view: "payment-test" }} className={rowClass}><FlaskConical className="size-7 shrink-0" aria-hidden="true" /><span className="flex-1">{tr("Testno plaćanje", "Test payment")}</span><ChevronRight className="size-6 text-muted-foreground" aria-hidden="true" /></Link>}
    </section>
    {busy && <p role="status">{tr("Spremam…", "Saving…")}</p>}
    {error && <p role="alert" className="break-words text-sm text-destructive">{error.message}</p>}
  </div>;
}

function AddCard({ language }: { language: string }) {
  const [stripe, setStripe] = useState<Promise<StripeJs | null> | null>(null);
  useEffect(() => { if (token) setStripe(loadStripe(token)); }, []);
  return <Elements stripe={stripe} options={{ locale: language === "en" ? "en" : "hr" }}><CardForm language={language} /></Elements>;
}

// Card fields live in the payment provider's frames, which cannot read the app's CSS tokens.
function useFrameColors() {
  const [colors, setColors] = useState<{ text: string; muted: string } | null>(null);
  useEffect(() => {
    const read = () => {
      const context = document.createElement("canvas").getContext("2d");
      const rgb = (name: string, fallback: string) => {
        if (!context) return fallback;
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = getComputedStyle(document.body).getPropertyValue(name).trim() || fallback;
        context.fillRect(0, 0, 1, 1);
        const [r = 0, g = 0, b = 0] = context.getImageData(0, 0, 1, 1).data;
        return `rgb(${r}, ${g}, ${b})`;
      };
      setColors({ text: rgb("--foreground", "#111111"), muted: rgb("--muted-foreground", "#777777") });
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return colors;
}

function CardForm({ language }: { language: string }) {
  const tr = useCopy(language);
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const start = useServerFn(startCardSetup);
  const finish = useServerFn(finishCardSetup);
  const colors = useFrameColors();
  const [complete, setComplete] = useState({ number: false, expiry: false, cvc: false });
  const [fieldError, setFieldError] = useState<Record<string, string | undefined>>({});
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const track = (field: "number" | "expiry" | "cvc") => (event: StripeElementChangeEvent) => {
    setComplete((value) => ({ ...value, [field]: event.complete }));
    setFieldError((value) => ({ ...value, [field]: event.error?.message }));
  };
  const save = useMutation({ mutationFn: async () => {
    const card = elements?.getElement(CardNumberElement);
    if (!stripe || !card) throw new Error(tr("Obrazac kartice još se učitava.", "The card form is still loading."));
    const setup = await start();
    if ("error" in setup) throw new Error(setup.error);
    const confirmed = await stripe.confirmCardSetup(setup.clientSecret, { payment_method: { card, billing_details: { name: name.trim() } } });
    if (confirmed.error) throw new Error(confirmed.error.message ?? tr("Karticu nije moguće potvrditi.", "The card could not be confirmed."));
    const result = await finish({ data: { setupIntentId: confirmed.setupIntent.id, ...(nickname.trim() && { nickname }) } });
    if ("error" in result) throw new Error(result.error);
    queryClient.setQueryData<PaymentMethodsState>(queryKey, (state) => ({ applePay: state?.applePay ?? false, googlePay: state?.googlePay ?? false, cards: [...(state?.cards ?? []).filter((item) => item.id !== result.card.id), result.card] }));
    await navigate({ to: "/profil", search: { view: "payments" } });
  } });
  function submit(event: FormEvent) { event.preventDefault(); if (ready && !save.isPending) save.mutate(); }
  const ready = Boolean(stripe) && complete.number && complete.expiry && complete.cvc && name.trim().length > 1;
  const style = colors ? { base: { color: colors.text, fontSize: "17px", fontFamily: "system-ui, sans-serif", "::placeholder": { color: colors.muted } }, invalid: { color: "#c0392b" } } : undefined;
  const frame = (id: string, label: string, error: string | undefined, child: ReactNode, icon?: ReactNode) => <div>
    <label htmlFor={id} className="mb-2 block text-base text-muted-foreground">{label}</label>
    <div className={fieldClass}>{icon}<div className="min-w-0 flex-1">{child}</div></div>
    {error && <p role="alert" className="mt-1 text-sm text-destructive">{error}</p>}
  </div>;
  return <form onSubmit={submit} className="space-y-6 py-2" noValidate>
    {isTest && <p role="note" className="rounded-2xl border border-primary/30 bg-secondary p-4 text-sm font-semibold text-secondary-foreground">{tr("Testni način: koristi 4242 4242 4242 4242, budući datum i bilo koji CVC. Ne unosi stvarnu karticu.", "Test mode: use 4242 4242 4242 4242, a future date and any CVC. Do not enter a real card.")}</p>}
    {style ? <>
      {frame("card-number", tr("Broj kartice", "Card number"), fieldError["number"], <CardNumberElement id="card-number" options={{ style, placeholder: "0000 0000 0000 0000", disableLink: true }} onChange={track("number")} />, <CreditCard className="size-6 shrink-0 text-muted-foreground" aria-hidden="true" />)}
      <div className="grid grid-cols-2 gap-4">
        {frame("card-expiry", tr("MM/GG", "MM/YY"), fieldError["expiry"], <CardExpiryElement id="card-expiry" options={{ style, placeholder: tr("MM/GG", "MM/YY") }} onChange={track("expiry")} />)}
        {frame("card-cvc", "CVC", fieldError["cvc"], <CardCvcElement id="card-cvc" options={{ style, placeholder: "000" }} onChange={track("cvc")} />)}
      </div>
    </> : <p role="status">{tr("Učitavam obrazac kartice…", "Loading the card form…")}</p>}
    <div><label htmlFor="card-holder" className="mb-2 block text-base text-muted-foreground">{tr("Ime vlasnika kartice", "Name of the card holder")}</label><Input id="card-holder" value={name} onChange={(event) => setName(event.target.value)} autoComplete="cc-name" maxLength={80} required className="h-14 rounded-xl bg-card px-4 text-base" /></div>
    <div><label htmlFor="card-nickname" className="mb-2 block text-base text-muted-foreground">{tr("Naziv kartice", "Card nickname")} <span className="text-sm">({tr("neobavezno", "optional")})</span></label><Input id="card-nickname" value={nickname} onChange={(event) => setNickname(event.target.value)} maxLength={40} placeholder={tr("npr. poslovna kartica", "e.g. work card")} className="h-14 rounded-xl bg-card px-4 text-base" /></div>
    <p className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-sm leading-relaxed"><ShieldCheck className="mt-0.5 size-6 text-primary" aria-hidden="true" /><span>{tr("Podaci kartice šifriraju se i sigurno čuvaju kod ovlaštenog pružatelja platnih usluga; Pokupi ne vidi cijeli broj kartice. Banka može privremeno rezervirati mali iznos radi provjere kartice, koji se sam otpušta. Spremanjem kartice prihvaćaš ", "Card details are encrypted and stored securely by a licensed payment provider; Pokupi never sees the full card number. Your bank may place a small pending authorization to verify the card, which is released automatically. By saving the card, you agree to the ")}<Link to="/uvjeti-koristenja" className="font-bold text-primary underline">{tr("Uvjete korištenja", "Terms of Use")}</Link>.</span></p>
    <Button type="submit" disabled={!ready || save.isPending} className="min-h-14 w-full rounded-full text-base font-bold">{save.isPending ? tr("Spremam karticu…", "Saving card…") : tr("Gotovo", "Done")}</Button>
    {save.error && <p role="alert" className="break-words text-sm text-destructive">{save.error.message}</p>}
  </form>;
}
