REVOKE ALL ON public.restaurant_payouts FROM anon;
REVOKE DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.restaurant_payouts, public.restaurants FROM authenticated;