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
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card transition-colors hover:border-primary/30 hover:shadow-elegant">
      <Link to="/products/$slug" params={{ slug: product.slug }} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-card">
          <ProductLogo
            logo={product.logo}
            alt={product.title}
            className="absolute inset-0 h-full w-full object-contain p-3"
          />

          {/* Top badges */}
          <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-10 flex items-start justify-between gap-2">
            <div className="flex flex-col items-start gap-1">
              {product.badge && (
                <span className="rounded-full bg-gradient-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground shadow-soft">
                  {product.badge}
                </span>
              )}
              {product.isInstantDelivery && (
                <span className="inline-flex items-center gap-1 rounded-full bg-success/95 px-2 py-0.5 text-[10px] font-semibold text-success-foreground shadow-soft backdrop-blur">
                  <Zap className="h-3 w-3" /> Instant
                </span>
              )}
            </div>
            {product.discountPercentage ? (
              <span className="rounded-full bg-destructive px-2 py-0.5 text-[10px] font-bold text-destructive-foreground shadow-soft">
                -{product.discountPercentage}%
              </span>
            ) : null}
          </div>

          {/* Bottom gradient overlay with rating + price */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-3 pb-2.5 pt-8">
            <div className="flex items-end justify-between gap-2 text-white">
              <div className="min-w-0">
                <RatingStars rating={product.rating} count={product.reviewCount} className="!text-white [&_span]:!text-white [&_svg]:!text-yellow-400" />
              </div>
              <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                {product.originalPrice && (
                  <span className="text-[11px] text-white/70 line-through">{formatCurrency(product.originalPrice)}</span>
                )}
                <span className="text-base font-bold text-white sm:text-lg">{formatCurrency(product.startingPrice)}</span>
              </div>
            </div>
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex min-w-0 items-center gap-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          <span className="min-w-0 flex-1 truncate">{product.brand}</span>
          {product.isVerified && (
            <span className="inline-flex shrink-0 items-center gap-1 text-primary">
              <ShieldCheck className="h-3 w-3" />
              <span className="hidden sm:inline">Verified</span>
            </span>
          )}
        </div>

        <Link to="/products/$slug" params={{ slug: product.slug }} className="line-clamp-2 text-sm font-semibold hover:text-primary sm:text-base">
          {product.title}
        </Link>
        <p className="line-clamp-2 text-xs text-muted-foreground">{product.shortDescription}</p>

        <div className="mt-auto grid gap-2 pt-3">
          <Button asChild className="w-full" size="sm">
            <Link to="/products/$slug" params={{ slug: product.slug }}>View details</Link>
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <a href={whatsappLink(message)} target="_blank" rel="noreferrer" className="min-w-0">
              <Button variant="whatsapp" size="sm" className="w-full gap-1 px-2 text-xs sm:text-sm">
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span className="truncate">WhatsApp</span>
              </Button>
            </a>
            <a href={telegramLink(message)} target="_blank" rel="noreferrer" className="min-w-0">
              <Button variant="telegram" size="sm" className="w-full gap-1 px-2 text-xs sm:text-sm">
                <TelegramIcon className="h-4 w-4 shrink-0" />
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
