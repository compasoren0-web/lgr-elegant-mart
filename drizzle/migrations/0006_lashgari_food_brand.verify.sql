-- Read-only verification for 0006_lashgari_food_brand.sql
-- Run AFTER the migration has been applied. This file makes no changes.

-- 1) Product counts and current brand values for the five targeted categories.
SELECT c.slug AS category_slug, c.name AS category_name, p.brand, COUNT(*) AS product_count
FROM public.products AS p
JOIN public.categories AS c ON c.id = p.category_id
WHERE c.slug IN ('rice', 'legumes', 'oil', 'sugar', 'tea')
GROUP BY c.slug, c.name, p.brand
ORDER BY c.slug, p.brand;

-- 2) Number of targeted products that still do not carry the requested brand.
SELECT COUNT(*) AS products_not_yet_branded
FROM public.products AS p
JOIN public.categories AS c ON c.id = p.category_id
WHERE c.slug IN ('rice', 'legumes', 'oil', 'sugar', 'tea')
  AND p.brand IS DISTINCT FROM 'بازرگانی لشگری';

-- Expected result after successful migration: products_not_yet_branded = 0.
