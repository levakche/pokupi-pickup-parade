CREATE INDEX IF NOT EXISTS customer_orders_active_city_idx ON public.customer_orders (lower(btrim(split_part(restaurant_address, ',', -1)))) WHERE NOT is_demo AND status IN ('received', 'preparing', 'ready');
CREATE OR REPLACE FUNCTION public.city_high_demand(p_city text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT CASE WHEN length(btrim(p_city)) BETWEEN 1 AND 80 THEN (
 SELECT count(*) >= 30 FROM (SELECT 1 FROM public.customer_orders WHERE NOT is_demo AND status IN ('received','preparing','ready') AND lower(btrim(split_part(restaurant_address, ',', -1))) = lower(btrim(p_city)) LIMIT 30) active_orders
 ) ELSE false END;
$$;
REVOKE ALL ON FUNCTION public.city_high_demand(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.city_high_demand(text) TO anon, authenticated;