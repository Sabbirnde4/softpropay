-- 1) product-images: drop blanket public read on a private bucket.
DROP POLICY IF EXISTS "product_images_public_read" ON storage.objects;

-- Admin-only management/read of raw objects; public display uses signed URLs.
DROP POLICY IF EXISTS "product_images_admin_read" ON storage.objects;
CREATE POLICY "product_images_admin_read"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'product-images' AND public.has_role(auth.uid(), 'admin'::app_role));

-- 2) user_roles: enforce no client-side writes at the privilege level too.
REVOKE INSERT, UPDATE, DELETE ON public.user_roles FROM anon, authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;