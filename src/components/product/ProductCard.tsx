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
    <div className="group flex h-full overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card hover:border-primary/30 hover:shadow-elegant flex-row sm:flex-col">
      {/* Image */}
      <Link
        to="/products/$slug"
        params={{ slug: product.slug }}
        className="relative block shrink-0 w-32 sm:w-full"
      >
        <div className="relative h-full sm:h-auto sm:aspect-[4/3] overflow-hidden bg-gradient-to-br from-accent via-accent/60 to-muted">
          <div
            aria-hidden
            className="absolute inset-0 flex items-center justify-center p-3 sm:p-6 text-4xl sm:text-6xl [&_img]:h-full [&_img]:w-full [&_img]:object-contain"
          >
            <ProductLogo logo={product.logo} alt={product.title} className="max-h-full max-w-full object-contain" />
          </div>
          {product.badge && (
            <span className="absolute left-2 top-2 sm:left-3 sm:top-3 z-10 rounded-full bg-gradient-primary px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide text-primary-foreground shadow-soft">
              {product.badge}
            </span>
          )}
          {product.discountPercentage ? (
            <span className="absolute right-2 top-2 sm:right-3 sm:top-3 z-10 rounded-full bg-destructive px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-destructive-foreground shadow-soft">
              -{product.discountPercentage}%
            </span>
          ) : null}
        </div>
      </Link>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-3 sm:gap-2 sm:p-4">
        <div className="flex min-w-0 items-center gap-2 text-[10px] sm:text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          <span className="min-w-0 flex-1 truncate">{product.brand}</span>
          {product.isVerified && (
            <span className="inline-flex shrink-0 items-center gap-1 text-primary">
              <ShieldCheck className="h-3 w-3" />
              <span className="hidden sm:inline">Verified</span>
            </span>
          )}
        </div>

        <Link
          to="/products/$slug"
          params={{ slug: product.slug }}
          className="line-clamp-2 text-sm font-semibold hover:text-primary sm:text-base"
        >
          {product.title}
        </Link>

        <p className="hidden sm:line-clamp-2 sm:block text-xs text-muted-foreground">
          {product.shortDescription}
        </p>

        <RatingStars rating={product.rating} count={product.reviewCount} className="mt-0.5" />

        <div className="mt-0.5 flex items-baseline gap-2">
          <span className="text-base sm:text-lg font-bold text-primary">
            {formatCurrency(product.startingPrice)}
          </span>
          {product.originalPrice && (
            <span className="text-[11px] sm:text-xs text-muted-foreground line-through">
              {formatCurrency(product.originalPrice)}
            </span>
          )}
        </div>

        {product.isInstantDelivery && (
          <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-success">
            <Zap className="h-3 w-3" /> Instant delivery
          </div>
        )}

        <div className="mt-auto grid gap-1.5 pt-2 sm:gap-2 sm:pt-3">
          <Link to="/products/$slug" params={{ slug: product.slug }}>
            <Button className="w-full" size="sm">
              View details
            </Button>
          </Link>
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
            <a href={whatsappLink(message)} target="_blank" rel="noreferrer" className="min-w-0">
              <Button variant="whatsapp" size="sm" className="w-full gap-1 px-1.5 text-[11px] sm:px-2 sm:text-sm">
                <WhatsAppIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                <span className="truncate">WhatsApp</span>
              </Button>
            </a>
            <a href={telegramLink(message)} target="_blank" rel="noreferrer" className="min-w-0">
              <Button variant="telegram" size="sm" className="w-full gap-1 px-1.5 text-[11px] sm:px-2 sm:text-sm">
                <TelegramIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                <span className="truncate">Telegram</span>
              </Button>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export { generateOrderReference };
