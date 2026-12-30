GRANT SELECT ON public.restaurants TO authenticated;
CREATE OR REPLACE FUNCTION public.save_merchant_profile(p_restaurant_id text,p_data jsonb,p_option_ids text[]) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.restaurants; country text; city text; h jsonb; ids_count integer;
BEGIN
 IF NOT public.has_role(auth.uid(),'restaurant') THEN RAISE EXCEPTION 'Restaurant access required'; END IF;
 SELECT * INTO r FROM public.restaurants WHERE id=p_restaurant_id AND owner_user_id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Restaurant unavailable'; END IF;
 IF length(btrim(coalesce(p_data->>'name',''))) NOT BETWEEN 2 AND 80 THEN RAISE EXCEPTION 'Invalid name'; END IF;
 IF p_option_ids IS NULL OR cardinality(p_option_ids)>150 OR cardinality(p_option_ids)<5 THEN RAISE EXCEPTION 'Invalid selection'; END IF;
 SELECT count(DISTINCT x) INTO ids_count FROM unnest(p_option_ids) x;
 IF ids_count<>cardinality(p_option_ids) THEN RAISE EXCEPTION 'Duplicate selection'; END IF;
 IF EXISTS(SELECT 1 FROM unnest(p_option_ids) x LEFT JOIN public.merchant_catalog_options c ON c.id=x WHERE c.id IS NULL OR (NOT c.active AND NOT EXISTS(SELECT 1 FROM public.restaurant_catalog_selections s WHERE s.restaurant_id=r.id AND s.option_id=x))) THEN RAISE EXCEPTION 'Inactive or missing option'; END IF;
 IF EXISTS(SELECT 1 FROM (VALUES('restaurant_type'),('price'),('country'),('city')) k(kind) WHERE (SELECT count(*) FROM public.merchant_catalog_options WHERE id=ANY(p_option_ids) AND kind=k.kind)<>1) THEN RAISE EXCEPTION 'Single selection required'; END IF;
 IF EXISTS(SELECT 1 FROM (VALUES('cuisine'),('food'),('payment')) k(kind) WHERE NOT EXISTS(SELECT 1 FROM public.merchant_catalog_options WHERE id=ANY(p_option_ids) AND kind=k.kind)) THEN RAISE EXCEPTION 'Classification required'; END IF;
 SELECT id INTO country FROM public.merchant_catalog_options WHERE id=ANY(p_option_ids) AND kind='country';
 SELECT name INTO city FROM public.merchant_catalog_options WHERE id=ANY(p_option_ids) AND kind='city' AND parent_id=country;
 IF city IS NULL THEN RAISE EXCEPTION 'City must belong to country'; END IF;
 IF length(btrim(coalesce(p_data->>'legal_name','')))<2 OR coalesce(p_data->>'business_oib','') !~ '^[0-9]{11}$' OR length(btrim(coalesce(p_data->>'postal_code','')))<2 OR length(btrim(coalesce(p_data->>'street_address','')))<2 OR coalesce(p_data->>'contact_email','') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN RAISE EXCEPTION 'Required business details'; END IF;
 IF p_data->>'latitude' IS NULL OR p_data->>'longitude' IS NULL THEN RAISE EXCEPTION 'Coordinates required'; END IF;
 IF NOT coalesce((p_data->>'pickup_available')::boolean,false) AND NOT coalesce((p_data->>'delivery_available')::boolean,false) THEN RAISE EXCEPTION 'Ordering method required'; END IF;
 IF jsonb_typeof(p_data->'opening_hours') IS DISTINCT FROM 'array' OR jsonb_array_length(p_data->'opening_hours')<>7 OR jsonb_typeof(p_data->'holiday_hours') IS DISTINCT FROM 'array' OR jsonb_array_length(p_data->'holiday_hours')>50 THEN RAISE EXCEPTION 'Invalid schedule'; END IF;
 FOR h IN SELECT value FROM jsonb_array_elements(p_data->'opening_hours') UNION ALL SELECT value FROM jsonb_array_elements(p_data->'holiday_hours') LOOP
  IF jsonb_typeof(h->'open') IS DISTINCT FROM 'boolean' THEN RAISE EXCEPTION 'Invalid day'; END IF;
  IF coalesce(h->>'from','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' OR coalesce(h->>'to','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' OR ((h->>'open')::boolean AND h->>'from'>=h->>'to') THEN RAISE EXCEPTION 'Invalid opening times'; END IF;
 END LOOP;
 IF (SELECT count(DISTINCT h->>'date') FROM jsonb_array_elements(p_data->'holiday_hours') h)<>jsonb_array_length(p_data->'holiday_hours') THEN RAISE EXCEPTION 'Duplicate holiday'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(p_data->'holiday_hours') h WHERE coalesce(h->>'date','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$') THEN RAISE EXCEPTION 'Holiday date required'; END IF;
 FOR h IN SELECT value FROM jsonb_array_elements(p_data->'holiday_hours') LOOP IF to_char((h->>'date')::date,'YYYY-MM-DD')<>h->>'date' THEN RAISE EXCEPTION 'Invalid holiday date'; END IF; END LOOP;
 IF coalesce(p_data->>'logo_path','')<>'' AND (split_part(p_data->>'logo_path','/',1)<>r.id OR p_data->>'logo_path' ~ '\.\.|%') THEN RAISE EXCEPTION 'Invalid logo path'; END IF;
 IF coalesce(p_data->>'cover_path','')<>'' AND (split_part(p_data->>'cover_path','/',1)<>r.id OR p_data->>'cover_path' ~ '\.\.|%') THEN RAISE EXCEPTION 'Invalid cover path'; END IF;
 UPDATE public.restaurants SET name=p_data->>'name',legal_name=p_data->>'legal_name',business_oib=p_data->>'business_oib',postal_code=p_data->>'postal_code',street_address=p_data->>'street_address',address=(p_data->>'street_address')||', '||city,
 cuisine=(SELECT left(string_agg(name,', ' ORDER BY name),80) FROM public.merchant_catalog_options WHERE id=ANY(p_option_ids) AND kind='cuisine'),
 latitude=(p_data->>'latitude')::double precision,longitude=(p_data->>'longitude')::double precision,contact_email=p_data->>'contact_email',phone=coalesce(p_data->>'phone',''),website=coalesce(p_data->>'website',''),logo_path=coalesce(p_data->>'logo_path',''),cover_path=coalesce(p_data->>'cover_path',''),description=coalesce(p_data->>'description',''),pickup_available=(p_data->>'pickup_available')::boolean,delivery_available=(p_data->>'delivery_available')::boolean,minimum_order_cents=(p_data->>'minimum_order_cents')::integer,preparation_minutes=(p_data->>'preparation_minutes')::integer,max_orders_per_slot=(p_data->>'max_orders_per_slot')::integer,opening_hours=p_data->'opening_hours',holiday_hours=p_data->'holiday_hours',temporarily_closed=(p_data->>'temporarily_closed')::boolean,profile_ready=true WHERE id=r.id;
 DELETE FROM public.restaurant_catalog_selections WHERE restaurant_id=r.id AND NOT(option_id=ANY(p_option_ids));
 INSERT INTO public.restaurant_catalog_selections(restaurant_id,option_id) SELECT r.id,x FROM unnest(p_option_ids) x ON CONFLICT DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.save_merchant_profile(text,jsonb,text[]) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_merchant_profile(text,jsonb,text[]) TO authenticated;