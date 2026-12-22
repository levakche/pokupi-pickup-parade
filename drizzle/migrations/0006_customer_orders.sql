CREATE TABLE public.customer_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  code text NOT NULL,
  restaurant_id text NOT NULL,
  restaurant_name text NOT NULL,
  restaurant_address text NOT NULL,
  items jsonb NOT NULL,
  subtotal_cents integer NOT NULL CHECK (subtotal_cents >= 0),
  delivery_cents integer NOT NULL DEFAULT 0 CHECK (delivery_cents >= 0),
  total_cents integer NOT NULL CHECK (total_cents >= 0),
  mode text NOT NULL CHECK (mode IN ('pickup', 'delivery')),
  delivery_address text,
  note text,
  payment_label text NOT NULL,
  payment_session_id text UNIQUE,
  status text NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'preparing', 'ready', 'completed', 'cancelled')),
  is_demo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX customer_orders_user_created_idx ON public.customer_orders (user_id, created_at DESC);
GRANT SELECT ON public.customer_orders TO authenticated;
GRANT ALL ON public.customer_orders TO service_role;
ALTER TABLE public.customer_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own orders" ON public.customer_orders FOR SELECT TO authenticated USING (user_id = (select auth.uid()));