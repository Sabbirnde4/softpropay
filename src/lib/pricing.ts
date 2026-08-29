import type { ProductPackage } from "@/types";

/** Unified pricing computation for a package. Source of truth for savings math. */
export function computePackagePricing(pkg: Pick<ProductPackage, "price" | "originalPrice">) {
  const price = pkg.price;
  const original = pkg.originalPrice;
  const savings = original ? Math.max(0, original - price) : 0;
  const savingsPct = original && original > 0 ? Math.round((savings / original) * 100) : 0;
  return { price, original, savings, savingsPct };
}

/** Pick the best-value package by biggest discount percentage. */
export function pickBestValuePackageId(packages: ProductPackage[]): string | null {
  if (packages.length < 2) return null;
  let bestId = packages[packages.length - 1].id;
  let bestPct = -1;
  for (const p of packages) {
    const { savingsPct } = computePackagePricing(p);
    if (savingsPct > bestPct) {
      bestPct = savingsPct;
      bestId = p.id;
    }
  }
  return bestId;
}

/** Transform a Supabase Storage public URL to request a resized/optimized image. */
export function optimizedImageUrl(url: string, width = 600): string {
  if (!url || !url.startsWith("http")) return url;
  // Convert /storage/v1/object/public/... -> /storage/v1/render/image/public/... with width param.
  if (url.includes("/storage/v1/object/public/")) {
    const rendered = url.replace("/storage/v1/object/public/", "/storage/v1/render/image/public/");
    const sep = rendered.includes("?") ? "&" : "?";
    return `${rendered}${sep}width=${width}&resize=contain&quality=70`;
  }
  // Signed URLs (private buckets) support the same transform endpoint.
  if (url.includes("/storage/v1/object/sign/")) {
    const rendered = url.replace("/storage/v1/object/sign/", "/storage/v1/render/image/sign/");
    const sep = rendered.includes("?") ? "&" : "?";
    return `${rendered}${sep}width=${width}&resize=contain&quality=70`;
  }
  return url;
}
