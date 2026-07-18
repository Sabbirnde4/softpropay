type Props = {
  logo: string;
  alt?: string;
  className?: string;
  /** Set true for above-the-fold / LCP images (hero, product detail). Others stay lazy. */
  priority?: boolean;
};

export function ProductLogo({ logo, alt = "", className, priority = false }: Props) {
  const isImage = logo.startsWith("/") || logo.startsWith("http");
  if (isImage) {
    return (
      <img
        src={logo}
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
