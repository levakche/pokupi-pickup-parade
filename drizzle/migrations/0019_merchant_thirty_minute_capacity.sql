CREATE INDEX customer_orders_restaurant_slot_idx ON public.customer_orders(restaurant_id,created_at) WHERE NOT is_demo AND status<>'cancelled';
CREATE OR REPLACE FUNCTION public.enforce_merchant_capacity() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.restaurants; slot_start timestamptz; n integer;
BEGIN
 IF NEW.is_demo THEN RETURN NEW; END IF;
 IF TG_OP='UPDATE' AND NOT OLD.is_demo AND NEW.restaurant_id=OLD.restaurant_id AND NEW.created_at=OLD.created_at AND OLD.status<>'cancelled' THEN RETURN NEW; END IF;
 SELECT * INTO r FROM public.restaurants WHERE id=NEW.restaurant_id FOR UPDATE;
 IF NOT FOUND OR r.is_frozen OR r.temporarily_closed THEN RAISE EXCEPTION 'Restaurant unavailable'; END IF;
 IF NEW.status='cancelled' OR NOT r.profile_ready THEN RETURN NEW; END IF;
 slot_start:=to_timestamp(floor(extract(epoch FROM NEW.created_at)/1800)*1800);
 SELECT count(*) INTO n FROM public.customer_orders WHERE restaurant_id=r.id AND NOT is_demo AND status<>'cancelled' AND created_at>=slot_start AND created_at<slot_start+interval '30 minutes' AND id<>NEW.id;
 IF n>=r.max_orders_per_slot THEN RAISE EXCEPTION 'Maximum orders for this 30 minute slot reached'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER enforce_merchant_capacity BEFORE INSERT OR UPDATE OF is_demo,status,restaurant_id,created_at ON public.customer_orders FOR EACH ROW EXECUTE FUNCTION public.enforce_merchant_capacity();