CREATE TABLE public.partner_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  owner_name text NOT NULL,
  company_oib text NOT NULL,
  restaurant_name text NOT NULL,
  headquarters_address text NOT NULL,
  company_iban text NOT NULL,
  monthly_orders integer NOT NULL
);
CREATE INDEX partner_applications_created_at_idx ON public.partner_applications (created_at DESC);
GRANT SELECT ON public.partner_applications TO authenticated;
GRANT ALL ON public.partner_applications TO service_role;
ALTER TABLE public.partner_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read partner applications" ON public.partner_applications FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));