DROP POLICY IF EXISTS packages_public_read ON public.product_packages;

CREATE POLICY packages_public_read ON public.product_packages
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.products p
    WHERE p.id = product_packages.product_id
      AND p.active = true
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);