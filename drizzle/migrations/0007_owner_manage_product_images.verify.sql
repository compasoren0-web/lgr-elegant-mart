-- Read-only verification: owner/admin policy must exist for product_images.
SELECT policyname, cmd, roles, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'product_images'
ORDER BY policyname;

-- Read-only catalog integrity checks.
SELECT
  (SELECT COUNT(*) FROM public.products) AS total_products,
  (SELECT COUNT(*) FROM public.products WHERE is_published) AS published_products,
  (SELECT COUNT(*) FROM public.product_images) AS total_product_images,
  (SELECT COUNT(*) FROM public.products p WHERE NOT EXISTS (
    SELECT 1 FROM public.product_images i WHERE i.product_id = p.id
  )) AS products_without_images;
