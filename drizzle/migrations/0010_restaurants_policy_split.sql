DROP POLICY "Admins manage restaurants" ON public.restaurants;
DROP POLICY "Anyone sees which restaurants are frozen" ON public.restaurants;
CREATE POLICY "Guests see which restaurants are frozen" ON public.restaurants FOR SELECT TO anon USING (is_frozen);
CREATE POLICY "Admins read all, others frozen restaurants" ON public.restaurants FOR SELECT TO authenticated
  USING (is_frozen OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins add restaurants" ON public.restaurants FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins update restaurants" ON public.restaurants FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));