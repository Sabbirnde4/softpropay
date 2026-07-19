import { optimizedImageUrl } from "@/lib/pricing";

type Props = {
  logo: string;
  alt?: string;
  className?: string;
  /** Set true for above-the-fold / LCP images (hero, product detail). Others stay lazy. */
  priority?: boolean;
  /** Width hint used to request an optimized Supabase image render. */
  width?: number;
};

export function ProductLogo({ logo, alt = "", className, priority = false, width = 600 }: Props) {
  const isImage = logo.startsWith("/") || logo.startsWith("http");
  if (isImage) {
    const src = optimizedImageUrl(logo, width);
    return (
      <img
        src={src}
        alt={alt}
        className={className ?? "h-[1em] w-[1em] object-contain"}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        {...(priority ? { fetchPriority: "high" as const } : { fetchPriority: "low" as const })}
      />
    );
  }
  return <>{logo}</>;
}
