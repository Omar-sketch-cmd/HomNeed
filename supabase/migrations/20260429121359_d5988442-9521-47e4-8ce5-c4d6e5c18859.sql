
-- Fix search_path on trigger function
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

-- Revoke direct execute on SECURITY DEFINER funcs from API roles
REVOKE EXECUTE ON FUNCTION public.bootstrap_first_admin() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
-- Keep authenticated EXECUTE on has_role so RLS policies can call it
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

-- Restrict order inserts: must include all required fields and reasonable totals
DROP POLICY IF EXISTS "Anyone can place an order" ON public.orders;
CREATE POLICY "Anyone can place an order" ON public.orders FOR INSERT
  WITH CHECK (
    char_length(customer_name) BETWEEN 1 AND 120
    AND char_length(customer_phone) BETWEEN 4 AND 30
    AND char_length(customer_address) BETWEEN 4 AND 500
    AND total >= 0 AND total <= 1000000
    AND jsonb_typeof(items) = 'array'
    AND jsonb_array_length(items) BETWEEN 1 AND 100
    AND status = 'pending'
  );
