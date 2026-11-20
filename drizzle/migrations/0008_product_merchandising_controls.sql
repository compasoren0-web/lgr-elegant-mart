BEGIN;

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_best_seller boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_new_arrival boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS display_order integer NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS products_storefront_order_idx
  ON public.products (is_published, display_order, created_at DESC);

-- Seed the latest published products into the "new arrivals" rail once.
WITH latest_products AS (
  SELECT id
  FROM public.products
  WHERE is_published = true
  ORDER BY created_at DESC
  LIMIT 12
)
UPDATE public.products
SET is_new_arrival = true
WHERE id IN (SELECT id FROM latest_products)
  AND is_new_arrival = false;

COMMIT;
