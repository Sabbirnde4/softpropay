type Props = { logo: string; alt?: string; className?: string };

export function ProductLogo({ logo, alt = "", className }: Props) {
  const isImage = logo.startsWith("/") || logo.startsWith("http");
  if (isImage) {
    return (
      <img
        src={logo}
        alt={alt}
        className={className ?? "h-[1em] w-[1em] object-contain"}
        loading="lazy"
        decoding="async"
      />
    );
  }
  return <>{logo}</>;
}
