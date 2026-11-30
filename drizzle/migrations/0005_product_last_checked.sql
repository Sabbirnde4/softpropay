ALTER TABLE public.product_packages ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.product_packages SET updated_at = created_at;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.touch_product_from_package()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.products SET updated_at = now()
  WHERE id = COALESCE(NEW.product_id, OLD.product_id);
  IF TG_OP = 'UPDATE' AND NEW.product_id IS DISTINCT FROM OLD.product_id THEN
    UPDATE public.products SET updated_at = now() WHERE id = OLD.product_id;
  END IF;
  RETURN NULL;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.touch_product_from_package() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS products_set_updated_at ON public.products;
CREATE TRIGGER products_set_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS product_packages_set_updated_at ON public.product_packages;
CREATE TRIGGER product_packages_set_updated_at BEFORE UPDATE ON public.product_packages
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS product_packages_touch_product ON public.product_packages;
CREATE TRIGGER product_packages_touch_product AFTER INSERT OR UPDATE OR DELETE ON public.product_packages
  FOR EACH ROW EXECUTE FUNCTION public.touch_product_from_package();

UPDATE public.products p SET updated_at = GREATEST(p.updated_at, COALESCE((SELECT max(created_at) FROM public.product_packages pp WHERE pp.product_id = p.id), p.updated_at));