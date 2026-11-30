/**
 * Compact, text-only payment method badges for footer/checkout.
 * No images — labels only.
 */
export function PaymentIcons({
  className = "",
  size = "sm",
}: {
  className?: string;
  size?: "sm" | "md";
}) {
  const pill =
    size === "md"
      ? "h-8 px-2.5 text-[11px]"
      : "h-6 px-2 text-[10px]";

  const methods = ["bKash", "Nagad", "Rocket", "Visa", "Mastercard", "Card"];

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {methods.map((label) => (
        <span
          key={label}
          className={`inline-flex ${pill} items-center rounded-md bg-muted font-semibold uppercase tracking-wide text-muted-foreground ring-1 ring-border`}
          title={label}
        >
          {label}
        </span>
      ))}
    </div>
  );
}
