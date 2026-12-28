CREATE TABLE public.merchant_catalog_options (
 id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
 kind text NOT NULL CHECK(kind IN ('restaurant_type','cuisine','food','dietary','price','payment','country','city')),
 name text NOT NULL CHECK(length(btrim(name)) BETWEEN 1 AND 80),
 parent_id text REFERENCES public.merchant_catalog_options(id),
 active boolean NOT NULL DEFAULT true
);
CREATE UNIQUE INDEX merchant_catalog_name_idx ON public.merchant_catalog_options(kind,lower(btrim(name)),coalesce(parent_id,''));
CREATE INDEX merchant_catalog_parent_idx ON public.merchant_catalog_options(parent_id);
GRANT SELECT ON public.merchant_catalog_options TO anon,authenticated;
GRANT INSERT,UPDATE ON public.merchant_catalog_options TO authenticated;
GRANT ALL ON public.merchant_catalog_options TO service_role;
ALTER TABLE public.merchant_catalog_options ENABLE ROW LEVEL SECURITY;
CREATE POLICY catalog_guest_read ON public.merchant_catalog_options FOR SELECT TO anon USING(true);
CREATE POLICY catalog_user_read ON public.merchant_catalog_options FOR SELECT TO authenticated USING(true);
CREATE POLICY catalog_admin_insert ON public.merchant_catalog_options FOR INSERT TO authenticated WITH CHECK((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY catalog_admin_update ON public.merchant_catalog_options FOR UPDATE TO authenticated USING((select public.has_role((select auth.uid()),'admin'))) WITH CHECK((select public.has_role((select auth.uid()),'admin')));
INSERT INTO public.merchant_catalog_options(id,kind,name,parent_id) VALUES
 ('country-hr','country','Hrvatska',NULL),('city-zagreb','city','Zagreb','country-hr'),
 ('type-restaurant','restaurant_type','Restoran',NULL),('type-bakery','restaurant_type','Pekarnica',NULL),('type-cafe','restaurant_type','Kafić',NULL),('type-fast','restaurant_type','Brza hrana',NULL),
 ('price-1','price','€',NULL),('price-2','price','€€',NULL),('price-3','price','€€€',NULL),
 ('payment-card','payment','Kartica',NULL),('payment-apple','payment','Apple Pay',NULL),('payment-google','payment','Google Pay',NULL),
 ('food-pizza','food','Pizza',NULL),('food-burgeri','food','Burgeri',NULL),('food-azijska','food','Azijska',NULL),('food-zdravo','food','Zdravo',NULL),('food-pekara','food','Pekara',NULL),('food-kava','food','Kava',NULL),
 ('cuisine-croatian','cuisine','Hrvatska kuhinja',NULL),('cuisine-italian','cuisine','Talijanska kuhinja',NULL),('cuisine-american','cuisine','Američka kuhinja',NULL),('cuisine-mexican','cuisine','Meksička kuhinja',NULL),('cuisine-chinese','cuisine','Kineska kuhinja',NULL),('cuisine-japanese','cuisine','Japanska kuhinja',NULL),('cuisine-korean','cuisine','Korejska kuhinja',NULL),('cuisine-thai','cuisine','Tajlandska kuhinja',NULL),('cuisine-indian','cuisine','Indijska kuhinja',NULL),('cuisine-turkish','cuisine','Turska kuhinja',NULL),('cuisine-greek','cuisine','Grčka kuhinja',NULL),('cuisine-mediterranean','cuisine','Mediteranska kuhinja',NULL),('cuisine-french','cuisine','Francuska kuhinja',NULL),('cuisine-lebanese','cuisine','Libanonska kuhinja',NULL),('cuisine-balkan','cuisine','Balkanska kuhinja',NULL),('cuisine-international','cuisine','Međunarodna kuhinja',NULL),
 ('diet-vegetarian','dietary','Vegetarijansko',NULL),('diet-vegan','dietary','Vegansko',NULL),('diet-gluten','dietary','Bez glutena',NULL),('diet-lactose','dietary','Bez laktoze',NULL),('diet-halal','dietary','Halal',NULL),('diet-kosher','dietary','Košer',NULL),('diet-organic','dietary','Organsko',NULL),('diet-keto','dietary','Keto',NULL);
INSERT INTO public.merchant_catalog_options(kind,name) VALUES
 ('food','Tjestenina'),('food','Sendviči'),('food','Wrapovi'),('food','Kebab'),('food','Roštilj i BBQ'),('food','Sushi'),('food','Plodovi mora'),('food','Salate'),('food','Juhe'),('food','Tacos'),('food','Pržena piletina'),('food','Odrezak'),('food','Deserti'),('food','Sladoled'),('food','Doručak'),('food','Palačinke'),('food','Vafli'),('food','Street Food'),('food','Bowls'),('food','Hot Dog');
ALTER TABLE public.restaurants
 ADD COLUMN legal_name text NOT NULL DEFAULT '' CHECK(length(legal_name)<=150),
 ADD COLUMN business_oib text NOT NULL DEFAULT '' CHECK(business_oib='' OR business_oib ~ '^[0-9]{11}$'),
 ADD COLUMN postal_code text NOT NULL DEFAULT '' CHECK(length(postal_code)<=20),
 ADD COLUMN street_address text NOT NULL DEFAULT '' CHECK(length(street_address)<=120),
 ADD COLUMN latitude double precision CHECK(latitude BETWEEN -90 AND 90),
 ADD COLUMN longitude double precision CHECK(longitude BETWEEN -180 AND 180),
 ADD COLUMN phone text NOT NULL DEFAULT '' CHECK(length(phone)<=40),
 ADD COLUMN website text NOT NULL DEFAULT '' CHECK(website='' OR (website LIKE 'https://%' AND length(website)<=500)),
 ADD COLUMN logo_path text NOT NULL DEFAULT '',
 ADD COLUMN cover_path text NOT NULL DEFAULT '',
 ADD COLUMN description text NOT NULL DEFAULT '' CHECK(length(description)<=2000),
 ADD COLUMN pickup_available boolean NOT NULL DEFAULT true,
 ADD COLUMN delivery_available boolean NOT NULL DEFAULT false,
 ADD COLUMN minimum_order_cents integer NOT NULL DEFAULT 0 CHECK(minimum_order_cents BETWEEN 0 AND 1000000),
 ADD COLUMN preparation_minutes integer NOT NULL DEFAULT 20 CHECK(preparation_minutes BETWEEN 1 AND 240),
 ADD COLUMN max_orders_per_slot integer NOT NULL DEFAULT 10 CHECK(max_orders_per_slot BETWEEN 1 AND 1000),
 ADD COLUMN opening_hours jsonb NOT NULL DEFAULT '[]',
 ADD COLUMN holiday_hours jsonb NOT NULL DEFAULT '[]',
 ADD COLUMN temporarily_closed boolean NOT NULL DEFAULT false,
 ADD COLUMN profile_ready boolean NOT NULL DEFAULT false;
CREATE INDEX restaurants_owner_idx ON public.restaurants(owner_user_id);
CREATE TABLE public.restaurant_catalog_selections (
 restaurant_id text NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
 option_id text NOT NULL REFERENCES public.merchant_catalog_options(id),
 PRIMARY KEY(restaurant_id,option_id)
);
CREATE INDEX restaurant_selections_option_idx ON public.restaurant_catalog_selections(option_id);
GRANT SELECT ON public.restaurant_catalog_selections TO authenticated;
GRANT ALL ON public.restaurant_catalog_selections TO service_role;
ALTER TABLE public.restaurant_catalog_selections ENABLE ROW LEVEL SECURITY;
CREATE POLICY selections_owner_admin_read ON public.restaurant_catalog_selections FOR SELECT TO authenticated USING(restaurant_id IN (SELECT id FROM public.restaurants WHERE owner_user_id=(select auth.uid())) OR (select public.has_role((select auth.uid()),'admin')));
DROP POLICY "Admins read all, others frozen restaurants" ON public.restaurants;
CREATE POLICY "Admins owners read all others frozen" ON public.restaurants FOR SELECT TO authenticated USING(is_frozen OR owner_user_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));
CREATE OR REPLACE FUNCTION public.validate_merchant_catalog() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF NEW.kind='city' THEN
  IF NOT EXISTS(SELECT 1 FROM public.merchant_catalog_options WHERE id=NEW.parent_id AND kind='country') THEN RAISE EXCEPTION 'City requires country'; END IF;
 ELSIF NEW.parent_id IS NOT NULL THEN RAISE EXCEPTION 'Only city has a parent'; END IF;
 IF TG_OP='UPDATE' AND (NEW.id<>OLD.id OR NEW.kind<>OLD.kind OR NEW.parent_id IS DISTINCT FROM OLD.parent_id) THEN RAISE EXCEPTION 'Catalog identity is immutable'; END IF;
 IF NEW.kind='payment' AND lower(btrim(NEW.name)) IN ('gotovina','cash','revolut') THEN RAISE EXCEPTION 'Unsupported payment method'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_merchant_catalog BEFORE INSERT OR UPDATE ON public.merchant_catalog_options FOR EACH ROW EXECUTE FUNCTION public.validate_merchant_catalog();
CREATE OR REPLACE FUNCTION public.save_merchant_profile(p_restaurant_id text,p_data jsonb,p_option_ids text[]) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.restaurants; country text; city text; h jsonb; ids_count integer;
BEGIN
 IF NOT public.has_role(auth.uid(),'restaurant') THEN RAISE EXCEPTION 'Restaurant access required'; END IF;
 SELECT * INTO r FROM public.restaurants WHERE id=p_restaurant_id AND owner_user_id=auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Restaurant unavailable'; END IF;
 IF cardinality(p_option_ids)>150 OR cardinality(p_option_ids)<5 THEN RAISE EXCEPTION 'Invalid selection'; END IF;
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
  IF (h->>'open')::boolean AND (coalesce(h->>'from','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' OR coalesce(h->>'to','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' OR h->>'from'>=h->>'to') THEN RAISE EXCEPTION 'Invalid opening times'; END IF;
 END LOOP;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(p_data->'holiday_hours') h WHERE coalesce(h->>'date','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$') THEN RAISE EXCEPTION 'Holiday date required'; END IF;
 IF coalesce(p_data->>'logo_path','')<>'' AND p_data->>'logo_path' NOT LIKE r.id || '/%' THEN RAISE EXCEPTION 'Invalid logo path'; END IF;
 IF coalesce(p_data->>'cover_path','')<>'' AND p_data->>'cover_path' NOT LIKE r.id || '/%' THEN RAISE EXCEPTION 'Invalid cover path'; END IF;
 UPDATE public.restaurants SET name=p_data->>'name',legal_name=p_data->>'legal_name',business_oib=p_data->>'business_oib',postal_code=p_data->>'postal_code',street_address=p_data->>'street_address',address=(p_data->>'street_address')||', '||city,
 cuisine=(SELECT string_agg(name,', ' ORDER BY name) FROM public.merchant_catalog_options WHERE id=ANY(p_option_ids) AND kind='cuisine'),
 latitude=(p_data->>'latitude')::double precision,longitude=(p_data->>'longitude')::double precision,contact_email=p_data->>'contact_email',phone=coalesce(p_data->>'phone',''),website=coalesce(p_data->>'website',''),logo_path=coalesce(p_data->>'logo_path',''),cover_path=coalesce(p_data->>'cover_path',''),description=coalesce(p_data->>'description',''),pickup_available=(p_data->>'pickup_available')::boolean,delivery_available=(p_data->>'delivery_available')::boolean,minimum_order_cents=(p_data->>'minimum_order_cents')::integer,preparation_minutes=(p_data->>'preparation_minutes')::integer,max_orders_per_slot=(p_data->>'max_orders_per_slot')::integer,opening_hours=p_data->'opening_hours',holiday_hours=p_data->'holiday_hours',temporarily_closed=(p_data->>'temporarily_closed')::boolean,profile_ready=true WHERE id=r.id;
 DELETE FROM public.restaurant_catalog_selections WHERE restaurant_id=r.id AND NOT(option_id=ANY(p_option_ids));
 INSERT INTO public.restaurant_catalog_selections(restaurant_id,option_id) SELECT r.id,x FROM unnest(p_option_ids) x ON CONFLICT DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.save_merchant_profile(text,jsonb,text[]) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_merchant_profile(text,jsonb,text[]) TO authenticated;
CREATE OR REPLACE FUNCTION public.public_merchant_profiles() RETURNS TABLE(id text,name text,address text,cuisine text,description text,logo_path text,cover_path text,pickup_available boolean,delivery_available boolean,minimum_order_cents integer,preparation_minutes integer,temporarily_closed boolean,opening_hours jsonb,holiday_hours jsonb,profile_ready boolean,selections jsonb) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT r.id,r.name,r.address,r.cuisine,r.description,r.logo_path,r.cover_path,r.pickup_available,r.delivery_available,r.minimum_order_cents,r.preparation_minutes,r.temporarily_closed,r.opening_hours,r.holiday_hours,r.profile_ready,
 coalesce((SELECT jsonb_agg(jsonb_build_object('id',c.id,'kind',c.kind,'name',c.name)) FROM public.restaurant_catalog_selections s JOIN public.merchant_catalog_options c ON c.id=s.option_id WHERE s.restaurant_id=r.id),'[]'::jsonb)
 FROM public.restaurants r WHERE NOT r.is_frozen ORDER BY r.id LIMIT 1000
$$;
REVOKE ALL ON FUNCTION public.public_merchant_profiles() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_merchant_profiles() TO anon,authenticated,service_role;