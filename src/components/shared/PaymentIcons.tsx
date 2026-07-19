import { CreditCard } from "lucide-react";
import bkashAsset from "@/assets/bkash.png.asset.json";
import nagadAsset from "@/assets/nagad.png.asset.json";
import rocketAsset from "@/assets/rocket.png.asset.json";


/**
 * Compact, self-contained payment method badges for footer/checkout.
 * Uses brand colors + text so we don't ship extra image assets.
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
      ? "h-8 px-2 text-[11px]"
      : "h-6 px-1.5 text-[10px]";
  const imgH = size === "md" ? "h-6" : "h-5";

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      <span
        className={`inline-flex ${pill} items-center rounded-md bg-white ring-1 ring-slate-200 shadow-sm`}
        title="bKash"
      >
        <img src={bkashAsset.url} alt="bKash" className={`${imgH} w-auto object-contain`} loading="lazy" decoding="async" />
      </span>
      <span
        className={`inline-flex ${pill} items-center rounded-md bg-white ring-1 ring-slate-200 shadow-sm`}
        title="Nagad"
      >
        <img src={nagadAsset.url} alt="Nagad" className={`${imgH} w-auto object-contain`} loading="lazy" decoding="async" />
      </span>
      <span
        className={`inline-flex ${pill} items-center rounded-md bg-white ring-1 ring-slate-200 shadow-sm`}
        title="Rocket"
      >
        <img src={rocketAsset.url} alt="Rocket" className={`${imgH} w-auto object-contain`} loading="lazy" decoding="async" />
      </span>

      <span
        className={`inline-flex ${pill} items-center rounded-md font-bold italic tracking-tight text-white shadow-sm`}
        style={{ backgroundColor: "#1A1F71" }}
        title="Visa"
      >
        VISA
      </span>
      <span
        className={`inline-flex ${pill} items-center gap-0.5 rounded-md bg-white font-bold tracking-tight text-slate-900 ring-1 ring-slate-200 shadow-sm`}
        title="Mastercard"
      >
        <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#EB001B" }} />
        <span className="-ml-1 inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#F79E1B", mixBlendMode: "multiply" }} />
        <span className="ml-0.5">MC</span>
      </span>
      <span
        className={`inline-flex ${pill} items-center gap-1 rounded-md bg-muted font-semibold text-muted-foreground ring-1 ring-border`}
        title="Card payments"
      >
        <CreditCard className="h-3 w-3" /> Card
      </span>
    </div>
  );
}
