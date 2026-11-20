-- Align food-product brands with the Lashgari trading brand.
-- Safe to rerun: rows already carrying this brand are left unchanged.
BEGIN;

UPDATE public.products AS p
SET brand = 'بازرگانی لشگری'
FROM public.categories AS c
WHERE c.id = p.category_id
  AND c.slug IN ('rice', 'legumes', 'oil', 'sugar', 'tea')
  AND p.brand IS DISTINCT FROM 'بازرگانی لشگری';

COMMIT;
