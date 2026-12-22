ALTER TABLE public.restaurants ADD COLUMN contact_email text CHECK (contact_email IS NULL OR char_length(contact_email) <= 254);
ALTER TABLE public.restaurants ADD COLUMN owner_user_id uuid;
CREATE UNIQUE INDEX restaurants_owner_user_id_idx ON public.restaurants (owner_user_id) WHERE owner_user_id IS NOT NULL;

CREATE FUNCTION public.admin_restaurants()
RETURNS TABLE (id text, name text, cuisine text, address text, is_frozen boolean, contact_email text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id, r.name, r.cuisine, r.address, r.is_frozen, r.contact_email
  FROM public.restaurants r
  WHERE public.has_role(auth.uid(), 'admin'::public.app_role)
  ORDER BY r.created_at, r.id
  LIMIT 1000
$$;
REVOKE EXECUTE ON FUNCTION public.admin_restaurants() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_restaurants() TO authenticated, service_role;
COMMENT ON FUNCTION public.admin_list_restaurants() IS 'DEPRECATED: replaced by admin_restaurants()';