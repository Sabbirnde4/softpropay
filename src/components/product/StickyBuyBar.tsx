import { Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { formatCurrency } from "@/lib/formatCurrency";
import { whatsappLink, telegramLink } from "@/lib/generateOrderMessage";
import type { ProductPackage } from "@/types";

type Props = {
  pkg: ProductPackage;
  qty: number;
  message: string;
  onBuyNow: () => void;
};

export function StickyBuyBar({ pkg, qty, message, onBuyNow }: Props) {
  return (
    <div
      style={{ bottom: "calc(4rem + env(safe-area-inset-bottom))" }}
      className="fixed inset-x-0 z-40 border-t bg-background/95 px-3 py-2.5 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.15)] backdrop-blur-md sm:hidden"
    >
      <div className="container-page flex items-center gap-1.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-1">
            <span className="text-base font-bold leading-none text-primary">{formatCurrency(pkg.price * qty)}</span>
            {pkg.originalPrice && (
              <span className="text-[10px] leading-none text-muted-foreground line-through">
                {formatCurrency(pkg.originalPrice * qty)}
              </span>
            )}
          </div>
          <div className="mt-1 truncate text-[9px] font-medium uppercase tracking-wide text-muted-foreground">
            {pkg.name}
          </div>
        </div>
        <a href={whatsappLink(message)} target="_blank" rel="noreferrer" aria-label="Order on WhatsApp" className="shrink-0">
          <Button size="sm" variant="whatsapp" className="h-11 gap-1 px-2.5">
            <WhatsAppIcon className="h-4 w-4" />
            <span className="text-xs font-semibold">Order</span>
          </Button>
        </a>
        <a href={telegramLink(message)} target="_blank" rel="noreferrer" aria-label="Order on Telegram" className="shrink-0">
          <Button size="sm" variant="telegram" className="h-11 gap-1 px-2.5">
            <TelegramIcon className="h-4 w-4" />
            <span className="text-xs font-semibold">Order</span>
          </Button>
        </a>
        <Button size="sm" className="h-11 shrink-0 gap-1 px-2.5 text-xs font-semibold" onClick={onBuyNow}>
          <Zap className="h-4 w-4" /> Buy
        </Button>
      </div>
    </div>
  );
}
