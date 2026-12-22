import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useMutation } from '@tanstack/react-query';
import { loadStripe } from '@stripe/stripe-js';
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { createDemoPayment, verifyDemoPayment } from '@/lib/demo-payments.functions';
import { requireDemoToken } from '@/lib/demo-payments';

export function DemoPayment({ language }: { language: string }) {
  const en = language === 'en';
  const token = import.meta.env['VITE_PAYMENTS_CLIENT_TOKEN'];
  const available = token?.startsWith('pk_test_');
  const create = useServerFn(createDemoPayment);
  const verify = useServerFn(verifyDemoPayment);
  const [checkout, setCheckout] = useState<{ clientSecret: string; sessionId: string } | null>(null);
  const [stripe, setStripe] = useState<ReturnType<typeof loadStripe> | null>(null);
  const start = useMutation({ mutationFn: async () => {
    const testToken = requireDemoToken(token);
    const result = await create({ data: { requestId: crypto.randomUUID(), language: en ? 'en' : 'hr' } });
    if ('error' in result) throw new Error(result.error);
    setStripe(loadStripe(testToken));
    setCheckout(result);
  } });
  const confirm = useMutation({ mutationFn: async (sessionId: string) => {
    const result = await verify({ data: { sessionId } });
    if ('error' in result) throw new Error(result.error);
    if (!result.paid) throw new Error(en ? 'Payment is not confirmed yet. Check again.' : 'Plaćanje još nije potvrđeno. Provjeri ponovno.');
    return true;
  } });
  const error = start.error ?? confirm.error;
  return <section className="space-y-5 py-5">
    <h2 className="text-2xl font-extrabold">{en ? 'Test payment' : 'Testno plaćanje'}</h2>
    <p className="rounded-2xl border border-primary/30 bg-secondary p-4 text-sm font-semibold text-secondary-foreground" role="note">{en ? 'Test mode only. No real money, food preparation or delivery. Do not enter a real card.' : 'Samo testni način. Bez stvarnog novca, pripreme hrane ili dostave. Ne unosi stvarnu karticu.'}</p>
    <div className="border-b border-border pb-4"><p className="font-bold">Margherita · Pizzeria Mondo</p><p className="mt-1 text-sm text-muted-foreground">{en ? 'Demo menu · 1 item · €9.50 · no additional fees' : 'Probni jelovnik · 1 komad · 9,50 € · bez dodatnih naknada'}</p></div>
    {!available ? <p role="status">{en ? 'Demo payments are only available in the test preview. Live checkout for demo menus is blocked.' : 'Probna plaćanja dostupna su samo u testnom pregledu. Stvarna naplata probnih jelovnika je blokirana.'}</p> : <>
      <p className="text-sm text-muted-foreground">{en ? 'Test card: 4242 4242 4242 4242, a future expiry date and any 3-digit CVC.' : 'Testna kartica: 4242 4242 4242 4242, budući datum isteka i bilo koji troznamenkasti CVC.'}</p>
      {confirm.isSuccess ? <p role="status" className="font-bold text-primary">{en ? 'Test payment confirmed. This is not a real order.' : 'Testno plaćanje potvrđeno. Ovo nije stvarna narudžba.'}</p> : checkout && stripe ? <>
        <EmbeddedCheckoutProvider stripe={stripe} options={{ clientSecret: checkout.clientSecret, onComplete: () => confirm.mutate(checkout.sessionId) }}><EmbeddedCheckout /></EmbeddedCheckoutProvider>
        <Button variant="outline" disabled={confirm.isPending} onClick={() => confirm.mutate(checkout.sessionId)}>{en ? 'Check payment status' : 'Provjeri status plaćanja'}</Button>
      </> : <Button disabled={start.isPending} onClick={() => start.mutate()} className="min-h-12 rounded-full">{start.isPending ? (en ? 'Opening checkout…' : 'Otvaram plaćanje…') : (en ? 'Test payment · €9.50' : 'Testiraj plaćanje · 9,50 €')}</Button>}
      {(start.isPending || confirm.isPending) && <p role="status">{en ? 'Please wait…' : 'Pričekaj…'}</p>}
    </>}
    {error && <p role="alert" className="break-words text-sm text-destructive">{error.message}</p>}
    <p className="text-sm text-muted-foreground">{en ? 'Live order checkout and saved-card management are not enabled yet.' : 'Stvarno plaćanje narudžbi i upravljanje spremljenim karticama još nisu uključeni.'}</p>
  </section>;
}
