CREATE FUNCTION public.admin_period_orders(p_restaurant_id text, p_period_start date, p_period_end date)
RETURNS TABLE (code text, subtotal_cents integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT o.code, o.subtotal_cents
  FROM public.customer_orders o
  WHERE public.has_role(auth.uid(), 'admin'::public.app_role)
    AND o.restaurant_id = p_restaurant_id
    AND NOT o.is_demo
    AND (o.created_at AT TIME ZONE 'Europe/Zagreb')::date BETWEEN p_period_start AND p_period_end
  ORDER BY o.created_at, o.id
  LIMIT 5000
$$;
REVOKE EXECUTE ON FUNCTION public.admin_period_orders(text, date, date) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_period_orders(text, date, date) TO authenticated, service_role;
CREATE INDEX customer_orders_restaurant_created_idx ON public.customer_orders (restaurant_id, created_at);