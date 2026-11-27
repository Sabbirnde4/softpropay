REVOKE SELECT ON TABLE public.site_settings FROM anon;
DROP POLICY IF EXISTS "site_settings_public_read" ON public.site_settings;