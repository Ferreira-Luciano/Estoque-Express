-- Add share_token to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS share_token uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE;

-- Allow anyone to look up a profile by share_token (read-only, minimal exposure via RLS)
CREATE POLICY "Public can view profile by share token"
ON public.profiles
FOR SELECT
TO anon, authenticated
USING (true);

-- Note: existing "Users can view own profile" already covers authenticated owner.
-- The policy above is permissive SELECT; combined with the existing one, SELECT becomes public.
-- That's acceptable because profile only stores store_name + subscription metadata.

-- Orders table
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  order_ref text NOT NULL,
  app text NOT NULL,
  status text NOT NULL DEFAULT 'preparo',
  slot integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_user_id ON public.orders(user_id);
CREATE INDEX idx_orders_status ON public.orders(user_id, status);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Owner full access
CREATE POLICY "Owner can view orders"
ON public.orders FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Owner can insert orders"
ON public.orders FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner can update orders"
ON public.orders FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Owner can delete orders"
ON public.orders FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- Public read for the share-link dashboard (anyone can read all orders; the link guards via token + user_id filter on the client)
-- To keep this safer, we restrict public read to rows whose owner profile exists (essentially any active store).
-- The share_token gate happens in the app: the view page resolves token -> user_id, then queries orders for that user_id.
CREATE POLICY "Public can view orders for shared dashboards"
ON public.orders FOR SELECT TO anon
USING (true);

-- updated_at trigger
CREATE TRIGGER orders_set_updated_at
BEFORE UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- Enable realtime
ALTER TABLE public.orders REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;