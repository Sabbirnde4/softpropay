import { supabase } from "@/integrations/supabase/client";
import type { Product, ProductCategory, ProductPackage } from "@/types";

type DbProduct = any;
type DbPackage = any;
type DbCategory = any;

function mapPackage(p: DbPackage): ProductPackage {
  return {
    id: p.id,
    name: p.name,
    duration: p.duration ?? "",
    price: Number(p.price),
    originalPrice: p.original_price != null ? Number(p.original_price) : undefined,
    description: p.description ?? undefined,
  };
}

export function mapProduct(row: DbProduct, categoryMap: Record<string, DbCategory> = {}): Product {
  const cat = row.category_id ? categoryMap[row.category_id] : undefined;
  const packages: ProductPackage[] = Array.isArray(row.product_packages) && row.product_packages.length
    ? row.product_packages.map(mapPackage)
    : [{
        id: `${row.id}-default`,
        name: "Standard",
        duration: row.delivery_time ?? "",
        price: Number(row.starting_price ?? 0),
        originalPrice: row.original_price != null ? Number(row.original_price) : undefined,
      }];

  // Single source of truth: derive from the cheapest package when available,
  // so cards, detail page, and admin always show the same price.
  const hasPackages = Array.isArray(row.product_packages) && row.product_packages.length > 0;
  const cheapest = hasPackages ? packages[0] : undefined;
  const startingPrice = cheapest ? cheapest.price : Number(row.starting_price ?? 0);
  const originalPrice = cheapest?.originalPrice ?? (row.original_price != null ? Number(row.original_price) : undefined);

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    brand: row.brand ?? "",
    category: cat?.name ?? "",
    categorySlug: cat?.slug ?? "",
    shortDescription: row.short_description ?? "",
    description: row.description ?? "",
    logo: row.logo_url ?? "📦",
    startingPrice,
    originalPrice,
    currency: row.currency ?? "BDT",
    discountPercentage: originalPrice && originalPrice > startingPrice
      ? Math.round(((originalPrice - startingPrice) / originalPrice) * 100)
      : undefined,
    packages: packages.sort((a, b) => a.price - b.price),
    supportedDevices: row.supported_devices ?? [],
    region: row.region ?? "Worldwide",
    licenseType: row.license_type ?? "",
    deliveryMethod: row.delivery_method ?? ["WhatsApp", "Telegram"],
    deliveryTime: row.delivery_time ?? "",
    availability: row.availability ?? "in_stock",
    rating: row.rating != null ? Number(row.rating) : 5,
    reviewCount: row.review_count ?? 0,
    features: row.features ?? [],
    requirements: row.requirements ?? [],
    activationSteps: row.activation_steps ?? [],
    restrictions: row.restrictions ?? undefined,
    refundPolicy: row.refund_policy ?? "",
    replacementPolicy: row.replacement_policy ?? "",
    badge: row.badge ?? undefined,
    isFeatured: row.is_featured ?? false,
    isBestSeller: row.is_best_seller ?? false,
    isVerified: row.is_verified ?? false,
    isInstantDelivery: row.is_instant_delivery ?? false,
  };
}

export function mapCategory(c: DbCategory): ProductCategory {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description ?? "",
    icon: c.icon ?? "Package",
  };
}

export async function fetchCategories(): Promise<ProductCategory[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("active", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapCategory);
}

export async function fetchProducts(): Promise<Product[]> {
  const [{ data: rows, error }, { data: cats, error: catErr }] = await Promise.all([
    supabase
      .from("products")
      .select("*, product_packages(*)")
      .eq("active", true)
      .order("created_at", { ascending: false }),
    supabase.from("categories").select("*"),
  ]);
  if (error) throw error;
  if (catErr) throw catErr;
  const map: Record<string, any> = {};
  (cats ?? []).forEach((c: any) => { map[c.id] = c; });
  return (rows ?? []).map((r: any) => mapProduct(r, map));
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*, product_packages(*)")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const catMap: Record<string, any> = {};
  if (data.category_id) {
    const { data: cat } = await supabase.from("categories").select("*").eq("id", data.category_id).maybeSingle();
    if (cat) catMap[cat.id] = cat;
  }
  return mapProduct(data, catMap);
}
