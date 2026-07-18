import { Link } from "@tanstack/react-router";
import { ShieldCheck, Zap } from "lucide-react";
import type { Product } from "@/types";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/formatCurrency";
import { RatingStars } from "@/components/shared/RatingStars";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { ProductLogo } from "@/components/product/ProductLogo";
import { whatsappLink, telegramLink, buildOrderMessage } from "@/lib/generateOrderMessage";
import { generateOrderReference } from "@/lib/formatCurrency";

export function ProductCard({ product }: { product: Product }) {
  const orderRef = `DGS-XXXXX`;
  const firstPkg = product.packages[0];
  const message = buildOrderMessage({
    items: [
      {
        id: product.id,
        productId: product.id,
        productSlug: product.slug,
        title: product.title,
        brand: product.brand,
        logo: product.logo,
        packageId: firstPkg.id,
        packageName: firstPkg.name,
        duration: firstPkg.duration,
        quantity: 1,
        price: firstPkg.price,
      },
    ],
    total: firstPkg.price,
    orderReference: orderRef,
  });

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card hover:border-primary/30 hover:shadow-elegant">
      <Link to="/products/$slug" params={{ slug: product.slug }} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-accent via-accent/60 to-muted sm:aspect-[4/3]">
          <div aria-hidden className="absolute inset-0 flex items-center justify-center p-4 sm:p-6 [&_img]:h-full [&_img]:w-full [&_img]:object-contain">
            <ProductLogo logo={product.logo} alt={product.title} className="max-h-full max-w-full object-contain" />
          </div>
          {product.badge && (
            <span className="absolute left-2 top-2 z-10 rounded-full bg-gradient-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground shadow-soft sm:left-3 sm:top-3 sm:px-2.5 sm:py-1">
              {product.badge}
            </span>
          )}
          {product.discountPercentage ? (
            <span className="absolute right-2 top-2 z-10 rounded-full bg-destructive px-2 py-0.5 text-[10px] font-bold text-destructive-foreground shadow-soft sm:right-3 sm:top-3 sm:px-2.5 sm:py-1">
              -{product.discountPercentage}%
            </span>
          ) : null}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:gap-2 sm:p-4">
        <div className="flex min-w-0 items-center gap-2 text-[10px] font-medium uppercase tracking-wide text-muted-foreground sm:text-[11px]">
          <span className="min-w-0 flex-1 truncate">{product.brand}</span>
          {product.isVerified && (
            <span className="inline-flex shrink-0 items-center gap-1 text-primary">
              <ShieldCheck className="h-3 w-3" />
              <span className="hidden sm:inline">Verified</span>
            </span>
          )}
        </div>

        <Link to="/products/$slug" params={{ slug: product.slug }} className="line-clamp-1 text-sm font-semibold hover:text-primary sm:line-clamp-2 sm:text-base">
          {product.title}
        </Link>
        <p className="hidden text-xs text-muted-foreground sm:line-clamp-2 sm:block">{product.shortDescription}</p>

        <div className="flex items-baseline gap-2">
          <span className="text-base font-bold text-primary sm:text-lg">{formatCurrency(product.startingPrice)}</span>
          {product.originalPrice && (
            <span className="text-[11px] text-muted-foreground line-through sm:text-xs">{formatCurrency(product.originalPrice)}</span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <RatingStars rating={product.rating} count={product.reviewCount} />
          {product.isInstantDelivery && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-success sm:text-[11px]"><Zap className="h-3 w-3" /> Instant</span>
          )}
        </div>

        <div className="mt-auto flex items-center gap-1.5 pt-2 sm:gap-2 sm:pt-3">
          <Button asChild size="sm" className="h-9 flex-1 px-2 text-xs sm:text-sm">
            <Link to="/products/$slug" params={{ slug: product.slug }}>View details</Link>
          </Button>
          <a href={whatsappLink(message)} target="_blank" rel="noreferrer" aria-label="Order on WhatsApp" className="shrink-0">
            <Button variant="whatsapp" size="sm" className="h-9 w-9 p-0 sm:w-auto sm:px-3">
              <WhatsAppIcon className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only sm:ml-1 sm:text-xs">WhatsApp</span>
            </Button>
          </a>
          <a href={telegramLink(message)} target="_blank" rel="noreferrer" aria-label="Order on Telegram" className="shrink-0">
            <Button variant="telegram" size="sm" className="h-9 w-9 p-0 sm:w-auto sm:px-3">
              <TelegramIcon className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only sm:ml-1 sm:text-xs">Telegram</span>
            </Button>
          </a>
        </div>
      </div>
    </div>
    </div>
  );
}

export { generateOrderReference };
