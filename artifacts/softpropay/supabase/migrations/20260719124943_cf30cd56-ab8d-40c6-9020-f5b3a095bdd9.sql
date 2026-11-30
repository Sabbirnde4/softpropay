
-- 1) Revoke PUBLIC execute on internal SECURITY DEFINER functions
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_count() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_count() TO authenticated, service_role;

-- has_role: only authenticated users and service_role
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- claim_first_admin: only authenticated
REVOKE ALL ON FUNCTION public.claim_first_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_first_admin() TO authenticated, service_role;

-- place_order: keep accessible to anon (guest checkout) and authenticated
REVOKE ALL ON FUNCTION public.place_order(text, text, text, text, text, text, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.place_order(text, text, text, text, text, text, text, text, jsonb) TO anon, authenticated, service_role;

-- 2) Rate limit inside place_order: max 3 orders per phone / 10 minutes
CREATE OR REPLACE FUNCTION public.place_order(p_customer_name text, p_phone text, p_email text, p_preferred_contact text, p_delivery_method text, p_note text, p_payment_method text, p_txn_id text, p_items jsonb)
 RETURNS TABLE(id uuid, order_reference text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_order_id UUID;
  v_ref TEXT;
  v_total NUMERIC(12,2) := 0;
  v_item JSONB;
  v_product RECORD;
  v_package RECORD;
  v_qty INT;
  v_unit_price NUMERIC(12,2);
  v_count INT;
  v_recent INT;
  v_phone TEXT;
BEGIN
  IF p_customer_name IS NULL OR length(trim(p_customer_name)) < 2 OR length(p_customer_name) > 120 THEN
    RAISE EXCEPTION 'Invalid customer name';
  END IF;
  IF p_phone IS NULL OR length(trim(p_phone)) < 6 OR length(p_phone) > 20 THEN
    RAISE EXCEPTION 'Invalid phone number';
  END IF;
  IF p_email IS NOT NULL AND length(p_email) > 254 THEN
    RAISE EXCEPTION 'Invalid email';
  END IF;
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' THEN
    RAISE EXCEPTION 'Items must be an array';
  END IF;

  v_count := jsonb_array_length(p_items);
  IF v_count < 1 OR v_count > 20 THEN
    RAISE EXCEPTION 'Order must contain 1 to 20 items';
  END IF;

  -- Rate limit: max 3 orders per phone within 10 minutes
  v_phone := trim(p_phone);
  SELECT COUNT(*) INTO v_recent
    FROM public.orders
   WHERE phone = v_phone
     AND created_at > now() - interval '10 minutes';
  IF v_recent >= 3 THEN
    RAISE EXCEPTION 'Too many orders in a short period. Please wait a few minutes and try again.'
      USING ERRCODE = 'check_violation';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := COALESCE((v_item->>'quantity')::INT, 1);
    IF v_qty < 1 OR v_qty > 50 THEN
      RAISE EXCEPTION 'Invalid quantity';
    END IF;

    SELECT p.id, p.title, p.starting_price, p.active
      INTO v_product
      FROM public.products p
     WHERE p.id = (v_item->>'product_id')::UUID;

    IF v_product.id IS NULL OR NOT v_product.active THEN
      RAISE EXCEPTION 'Product unavailable';
    END IF;

    v_unit_price := v_product.starting_price;
    v_package := NULL;

    IF (v_item->>'package_id') IS NOT NULL THEN
      SELECT pk.id, pk.name, pk.duration, pk.price
        INTO v_package
        FROM public.product_packages pk
       WHERE pk.id = (v_item->>'package_id')::UUID
         AND pk.product_id = v_product.id;
      IF v_package.id IS NULL THEN
        RAISE EXCEPTION 'Package not found';
      END IF;
      v_unit_price := v_package.price;
    END IF;

    v_total := v_total + (v_unit_price * v_qty);
  END LOOP;

  v_ref := 'DS-' || to_char(now(), 'YYMMDD') || '-' || upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  INSERT INTO public.orders (
    order_reference, customer_name, phone, email,
    preferred_contact, delivery_method, note,
    total_amount, status, payment_method, txn_id
  ) VALUES (
    v_ref, trim(p_customer_name), v_phone, NULLIF(trim(p_email), ''),
    COALESCE(NULLIF(p_preferred_contact, ''), 'whatsapp'),
    COALESCE(NULLIF(p_delivery_method, ''), 'whatsapp'),
    NULLIF(p_note, ''),
    v_total, 'pending'::order_status,
    NULLIF(p_payment_method, ''), NULLIF(p_txn_id, '')
  ) RETURNING orders.id INTO v_order_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := COALESCE((v_item->>'quantity')::INT, 1);

    SELECT p.id, p.title, p.starting_price
      INTO v_product FROM public.products p
     WHERE p.id = (v_item->>'product_id')::UUID;

    v_unit_price := v_product.starting_price;
    v_package := NULL;

    IF (v_item->>'package_id') IS NOT NULL THEN
      SELECT pk.id, pk.name, pk.duration, pk.price
        INTO v_package FROM public.product_packages pk
       WHERE pk.id = (v_item->>'package_id')::UUID;
      v_unit_price := v_package.price;
    END IF;

    INSERT INTO public.order_items (
      order_id, product_id, package_id, title,
      package_name, duration, quantity, unit_price
    ) VALUES (
      v_order_id, v_product.id, v_package.id, v_product.title,
      v_package.name, v_package.duration, v_qty, v_unit_price
    );
  END LOOP;

  RETURN QUERY SELECT v_order_id, v_ref;
END;
$function$;

-- Helpful index for rate-limit lookup
CREATE INDEX IF NOT EXISTS orders_phone_created_at_idx ON public.orders (phone, created_at DESC);
