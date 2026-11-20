BEGIN;

DROP POLICY IF EXISTS "Admins manage images" ON public.product_images;
DROP POLICY IF EXISTS "Admins and owners manage product images" ON public.product_images;

CREATE POLICY "Admins and owners manage product images"
ON public.product_images
FOR ALL
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  OR public.has_role(auth.uid(), 'owner'::public.app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  OR public.has_role(auth.uid(), 'owner'::public.app_role)
);

COMMIT;
