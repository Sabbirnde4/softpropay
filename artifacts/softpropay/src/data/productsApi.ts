import { supabase } from "@/integrations/supabase/client";
import type { Product, ProductCategory, ProductPackage } from "@/types";
import { resolveProductImage } from "@/lib/productImages";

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
    accountType: p.account_type === "shared" || p.account_type === "personal" ? p.account_type : undefined,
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
    logo: resolveProductImage(row.logo_url ?? "📦"),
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
    updatedAt: row.updated_at ?? undefined,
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

/**
 * Retry a transient-failing async operation with exponential backoff + jitter.
 * Only retries on network/5xx-style errors; PostgREST 4xx errors (validation,
 * permission, not-found) are re-thrown immediately since retrying won't help.
 */
const MAX_ATTEMPTS = 3;
const BASE_DELAY_MS = 300;

function isTransientError(err: any): boolean {
  if (!err) return false;
  // Supabase/PostgREST errors expose a `code` (Postgres SQLSTATE) and/or `status` (HTTP).
  const status: number | undefined = err.status ?? err.statusCode;
  const code: string | undefined = err.code;
  const message: string = (err.message ?? "").toLowerCase();

  // Network-level failures (fetch aborted, DNS, offline, etc.)
  if (message.includes("failed to fetch") || message.includes("network") || message.includes("timeout") || message.includes("fetch")) {
    return true;
  }
  // Retry on server errors and rate limits, not on client errors.
  if (typeof status === "number") {
    if (status >= 500 || status === 408 || status === 429) return true;
    if (status >= 400 && status < 500) return false;
  }
  // Postgres connection-class SQLSTATEs (08xxx = connection exception, 57P = admin shutdown, 53 = insufficient resources)
  if (code && (code.startsWith("08") || code.startsWith("57") || code.startsWith("53"))) return true;
  return false;
}

async function withRetry<T>(label: string, fn: () => Promise<T>): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt === MAX_ATTEMPTS || !isTransientError(err)) break;
      const delay = BASE_DELAY_MS * 2 ** (attempt - 1) + Math.random() * 150;
      // eslint-disable-next-line no-console
      console.warn(`[productsApi] ${label} attempt ${attempt} failed, retrying in ${Math.round(delay)}ms`, err);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr;
}

export async function fetchCategories(): Promise<ProductCategory[]> {
  return withRetry("fetchCategories", async () => {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("active", true)
      .order("sort_order", { ascending: true });
    if (error) throw error;
    return (data ?? []).map(mapCategory);
  });
}

// Only the columns product cards / list filters actually read. Selecting "*"
// pulled full rich descriptions, features, activation steps and policies for
// every product into the SSR HTML — several hundred KB that delayed FCP/LCP.
const CARD_COLUMNS =
  "id,slug,title,brand,category_id,short_description,logo_url,starting_price,original_price,currency,delivery_time,availability,rating,review_count,badge,is_featured,is_best_seller,is_verified,is_instant_delivery,created_at";

export async function fetchProducts(): Promise<Product[]> {
  return withRetry("fetchProducts", async () => {
    const [{ data: rows, error }, { data: cats, error: catErr }] = await Promise.all([
      supabase
        .from("products")
        .select(`${CARD_COLUMNS}, product_packages(id,name,duration,price,original_price,account_type)`)
        .eq("active", true)
        .order("created_at", { ascending: false }),
      supabase.from("categories").select("id,slug,name"),
    ]);

    if (error) throw error;
    if (catErr) throw catErr;
    const map: Record<string, any> = {};
    (cats ?? []).forEach((c: any) => { map[c.id] = c; });
    return (rows ?? []).map((r: any) => mapProduct(r, map));
  });
}

/**
 * Homepage payload: only the products the home page actually renders
 * (featured + best sellers) plus a cheap catalog count. Keeps the server-
 * rendered HTML and hydration payload small so first paint arrives sooner.
 */
export async function fetchHomeProducts(): Promise<{ products: Product[]; total: number }> {
  return withRetry("fetchHomeProducts", async () => {
    const [{ data: rows, error }, { data: cats, error: catErr }, { count }] = await Promise.all([
      supabase
        .from("products")
        .select(`${CARD_COLUMNS}, product_packages(id,name,duration,price,original_price,account_type)`)
        .eq("active", true)
        .or("is_featured.eq.true,is_best_seller.eq.true")
        .order("created_at", { ascending: false })
        .limit(16),
      supabase.from("categories").select("id,slug,name"),
      supabase.from("products").select("id", { count: "exact", head: true }).eq("active", true),
    ]);
    if (error) throw error;
    if (catErr) throw catErr;
    const map: Record<string, any> = {};
    (cats ?? []).forEach((c: any) => { map[c.id] = c; });
    return { products: (rows ?? []).map((r: any) => mapProduct(r, map)), total: count ?? 0 };
  });
}



export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  return withRetry(`fetchProductBySlug(${slug})`, async () => {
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
  });
}

/** Names of active payment methods, in display order (public read). */
export async function fetchPaymentMethodNames(): Promise<string[]> {
  return withRetry("fetchPaymentMethodNames", async () => {
    const { data, error } = await supabase
      .from("payment_methods")
      .select("name")
      .eq("active", true)
      .order("sort_order", { ascending: true });
    if (error) throw error;
    return Array.from(new Set((data ?? []).map((m: any) => String(m.name).trim()).filter(Boolean)));
  });
}
