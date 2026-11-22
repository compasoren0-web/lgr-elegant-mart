-- Contact-by-phone orders use the existing orders/order_items tables.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS order_channel text NOT NULL DEFAULT 'online'
    CHECK (order_channel IN ('online', 'contact')),
  ADD COLUMN IF NOT EXISTS customer_email text;

CREATE INDEX IF NOT EXISTS orders_channel_created_idx
  ON public.orders(order_channel, created_at DESC);

CREATE OR REPLACE FUNCTION public.create_contact_order(p_items jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_email text := NULLIF(auth.jwt() ->> 'email', '');
  v_order_id uuid;
  v_order_number text;
  v_subtotal bigint := 0;
  v_item jsonb;
  v_product record;
  v_quantity integer;
  v_customer_name text;
  v_customer_phone text;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'برای ثبت درخواست ابتدا وارد حساب کاربری شوید';
  END IF;

  IF v_email IS NULL THEN
    RAISE EXCEPTION 'ایمیل حساب کاربری در دسترس نیست؛ اطلاعات حساب را بررسی کنید';
  END IF;

  IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'سبد خرید معتبر نیست';
  END IF;
  IF jsonb_array_length(p_items) < 1 OR jsonb_array_length(p_items) > 50 THEN
    RAISE EXCEPTION 'سبد خرید معتبر نیست';
  END IF;

  SELECT display_name, phone INTO v_customer_name, v_customer_phone
  FROM public.profiles
  WHERE user_id = v_user_id;

  -- Validate every item and calculate the authoritative total from database prices.
  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    IF COALESCE(v_item ->> 'slug', '') = ''
       OR COALESCE(v_item ->> 'quantity', '') !~ '^[0-9]+$' THEN
      RAISE EXCEPTION 'اطلاعات یکی از کالاهای سبد خرید معتبر نیست';
    END IF;

    v_quantity := (v_item ->> 'quantity')::integer;
    IF v_quantity < 1 OR v_quantity > 999 THEN
      RAISE EXCEPTION 'تعداد یکی از کالاها معتبر نیست';
    END IF;

    SELECT id, name, sku, price_rial, stock
      INTO v_product
    FROM public.products
    WHERE slug = v_item ->> 'slug'
      AND is_published = true
    FOR SHARE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'یکی از کالاهای سبد خرید دیگر در فروشگاه موجود نیست';
    END IF;

    IF v_product.stock < v_quantity THEN
      RAISE EXCEPTION 'موجودی کالای «%» برای تعداد درخواستی کافی نیست', v_product.name;
    END IF;

    v_subtotal := v_subtotal + (v_product.price_rial * v_quantity);
  END LOOP;

  v_order_number := 'TEL-' || to_char(now(), 'YYYYMMDD') || '-' ||
                    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  INSERT INTO public.orders (
    order_number, user_id, status, payment_status,
    subtotal_rial, discount_rial, shipping_rial, total_rial,
    shipping_address, order_channel, customer_email
  ) VALUES (
    v_order_number, v_user_id, 'confirmed', 'created',
    v_subtotal, 0, 0, v_subtotal,
    jsonb_build_object(
      'order_channel', 'contact',
      'customer_email', v_email,
      'customer_name', v_customer_name,
      'customer_phone', v_customer_phone
    ),
    'contact', v_email
  )
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_quantity := (v_item ->> 'quantity')::integer;
    SELECT id, name, sku, price_rial
      INTO v_product
    FROM public.products
    WHERE slug = v_item ->> 'slug'
      AND is_published = true;

    INSERT INTO public.order_items (
      order_id, product_id, product_name, product_sku,
      unit_price_rial, quantity, line_total_rial
    ) VALUES (
      v_order_id, v_product.id, v_product.name, v_product.sku,
      v_product.price_rial, v_quantity, v_product.price_rial * v_quantity
    );
  END LOOP;

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'customer_email', v_email,
    'total_rial', v_subtotal
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_contact_order(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_contact_order(jsonb) TO authenticated;
