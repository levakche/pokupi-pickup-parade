DROP POLICY "Admins owners read all others frozen" ON public.restaurants;
CREATE POLICY "Admin and owner restaurant read" ON public.restaurants FOR SELECT TO authenticated USING(owner_user_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));
REVOKE SELECT ON public.restaurants FROM anon;
CREATE OR REPLACE FUNCTION public.public_frozen_restaurant_ids() RETURNS TABLE(id text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT id FROM public.restaurants WHERE is_frozen ORDER BY id LIMIT 1000 $$;
REVOKE ALL ON FUNCTION public.public_frozen_restaurant_ids() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_frozen_restaurant_ids() TO anon,authenticated,service_role;