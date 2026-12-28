CREATE POLICY merchant_branding_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK(bucket_id='restaurant-branding' AND (select public.has_role((select auth.uid()),'restaurant')) AND (storage.foldername(name))[1] IN (SELECT id FROM public.restaurants WHERE owner_user_id=(select auth.uid())));
CREATE POLICY merchant_branding_read ON storage.objects FOR SELECT TO authenticated USING(bucket_id='restaurant-branding' AND (storage.foldername(name))[1] IN (SELECT id FROM public.restaurants WHERE owner_user_id=(select auth.uid())));
DO $$ DECLARE f text; BEGIN
 SELECT pg_get_functiondef('public.save_merchant_profile(text,jsonb,text[])'::regprocedure) INTO f;
 f:=replace(f,'SELECT string_agg(name,'', '' ORDER BY name)','SELECT left(string_agg(name,'', '' ORDER BY name),80)');
 f:=replace(f,'IF cardinality(p_option_ids)>150', 'IF length(btrim(coalesce(p_data->>''name'',''''))) NOT BETWEEN 2 AND 80 THEN RAISE EXCEPTION ''Invalid name''; END IF; IF cardinality(p_option_ids)>150');
 f:=replace(f,'IF EXISTS(SELECT 1 FROM jsonb_array_elements(p_data->''holiday_hours'') h WHERE', 'IF (SELECT count(DISTINCT h->>''date'') FROM jsonb_array_elements(p_data->''holiday_hours'') h)<>jsonb_array_length(p_data->''holiday_hours'') THEN RAISE EXCEPTION ''Duplicate holiday''; END IF; IF EXISTS(SELECT 1 FROM jsonb_array_elements(p_data->''holiday_hours'') h WHERE');
 f:=replace(f,'IF coalesce(p_data->>''logo_path'','''')', 'FOR h IN SELECT value FROM jsonb_array_elements(p_data->''holiday_hours'') LOOP IF to_char((h->>''date'')::date,''YYYY-MM-DD'')<>h->>''date'' THEN RAISE EXCEPTION ''Invalid holiday date''; END IF; END LOOP; IF coalesce(p_data->>''logo_path'','''')');
 EXECUTE f;
END $$;