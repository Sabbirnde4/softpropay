import { optimizedImageUrl } from "@/lib/pricing";
import { resolveProductImage } from "@/lib/productImages";

type Props = {
  logo: string;
  alt?: string;
  className?: string;
  /** Set true for above-the-fold / LCP images (hero, product detail). Others stay lazy. */
  priority?: boolean;
  /** Width hint used to request an optimized Supabase image render (also the intrinsic width attr). */
  width?: number;
  /** Intrinsic height attr — set alongside width to reserve layout space (CLS). */
  height?: number;
  /** Responsive `sizes` attribute — tells the browser the rendered width so it picks the smallest candidate. */
  sizes?: string;
};

/** Candidate widths for the responsive srcSet (kept small — cards render ~300-500px). */
const CANDIDATES = [240, 360, 480, 720, 960];

export function ProductLogo({
  logo,
  alt = "",
  className,
  priority = false,
  width = 600,
  height,
  sizes,
}: Props) {
  logo = resolveProductImage(logo);
  const isImage = logo.startsWith("/") || logo.startsWith("http");
  if (isImage) {
    const src = optimizedImageUrl(logo, width);
    const candidates = CANDIDATES.filter((w) => w <= width * 2);
    const srcSet = candidates.length > 1
      ? candidates.map((w) => `${optimizedImageUrl(logo, w)} ${w}w`).join(", ")
      : undefined;
    return (
      <img
        src={src}
        {...(srcSet ? { srcSet, sizes: sizes ?? `(max-width: 640px) 100vw, ${width}px` } : {})}
        alt={alt}
        width={width}
        {...(height ? { height } : {})}
        className={className ?? "h-[1em] w-[1em] object-contain"}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        {...(priority ? { fetchPriority: "high" as const } : { fetchPriority: "low" as const })}
      />
    );
  }
  return <>{logo}</>;
}
