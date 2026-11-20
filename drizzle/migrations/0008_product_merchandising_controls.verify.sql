-- Read-only verification for the new product merchandising fields.
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'products'
  AND column_name IN ('is_featured', 'is_best_seller', 'is_new_arrival', 'display_order')
ORDER BY column_name;

SELECT COUNT(*) AS total_products,
       COUNT(*) FILTER (WHERE is_featured) AS featured_products,
       COUNT(*) FILTER (WHERE is_best_seller) AS best_sellers,
       COUNT(*) FILTER (WHERE is_new_arrival) AS new_arrivals
FROM public.products;
