CREATE TABLE public.restaurants (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 80),
  cuisine text NOT NULL DEFAULT '' CHECK (char_length(cuisine) <= 80),
  address text NOT NULL CHECK (char_length(address) BETWEEN 3 AND 200),
  is_frozen boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT (id, is_frozen) ON public.restaurants TO anon;
GRANT SELECT, INSERT, UPDATE ON public.restaurants TO authenticated;
GRANT ALL ON public.restaurants TO service_role;
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage restaurants" ON public.restaurants FOR ALL TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Anyone sees which restaurants are frozen" ON public.restaurants FOR SELECT TO anon, authenticated
  USING (is_frozen);

CREATE TABLE public.restaurant_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id text NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  period_start date NOT NULL CHECK (extract(day FROM period_start) IN (1, 16)),
  period_end date NOT NULL CHECK (period_end > period_start),
  orders integer NOT NULL DEFAULT 0 CHECK (orders >= 0),
  gross_cents integer NOT NULL DEFAULT 0 CHECK (gross_cents >= 0),
  paid_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (restaurant_id, period_start)
);
CREATE INDEX restaurant_payouts_period_idx ON public.restaurant_payouts (period_start DESC);
GRANT SELECT, INSERT, UPDATE ON public.restaurant_payouts TO authenticated;
GRANT ALL ON public.restaurant_payouts TO service_role;
ALTER TABLE public.restaurant_payouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage payouts" ON public.restaurant_payouts FOR ALL TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

INSERT INTO public.restaurants (id, name, cuisine, address) VALUES
  ('pizzeria-mondo', 'Pizzeria Mondo', 'Napolitanska pizza', 'Ilica 42, Zagreb'),
  ('burger-bb', 'Burger Bar BB', 'Smash burgeri', 'Tkalčićeva 18, Zagreb'),
  ('wok-wok', 'Wok Wok', 'Azijska kuhinja', 'Heinzelova 33, Zagreb'),
  ('zelena-zdjelica', 'Zelena zdjelica', 'Zdravo i svježe', 'Vlaška 71, Zagreb'),
  ('pekara-mlinar', 'Pekara Mlinar', 'Pekara i kava', 'Frankopanska 8, Zagreb');
INSERT INTO public.restaurant_payouts (restaurant_id, period_start, period_end, orders, gross_cents, paid_at) VALUES
  ('pizzeria-mondo', '2026-12-16', '2026-12-31', 180, 186000, NULL),
  ('burger-bb', '2026-12-16', '2026-12-31', 252, 248000, NULL),
  ('wok-wok', '2026-12-16', '2026-12-31', 96, 94000, NULL),
  ('zelena-zdjelica', '2026-12-16', '2026-12-31', 310, 296000, NULL),
  ('pekara-mlinar', '2026-12-16', '2026-12-31', 143, 72000, now());