REVOKE ALL ON public.restaurants FROM anon;
REVOKE SELECT ON public.restaurants FROM authenticated;
GRANT SELECT (id, is_frozen) ON public.restaurants TO anon, authenticated;

CREATE FUNCTION public.admin_list_restaurants()
RETURNS TABLE (id text, name text, cuisine text, address text, is_frozen boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id, r.name, r.cuisine, r.address, r.is_frozen
  FROM public.restaurants r
  WHERE public.has_role(auth.uid(), 'admin'::public.app_role)
  ORDER BY r.created_at, r.id
  LIMIT 1000
$$;
REVOKE EXECUTE ON FUNCTION public.admin_list_restaurants() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_restaurants() TO authenticated, service_role;