import { Link } from "@tanstack/react-router";
import { memo, useMemo } from "react";
import { ShieldCheck, Zap } from "lucide-react";
import type { Product } from "@/types";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/formatCurrency";
import { RatingStars } from "@/components/shared/RatingStars";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { ProductLogo } from "@/components/product/ProductLogo";
import { whatsappLink, telegramLink, buildOrderMessage } from "@/lib/generateOrderMessage";

export const ProductCard = memo(function ProductCard({ product }: { product: Product }) {
  const firstPkg = product.packages[0];
  // Message strings only change when the product identity/price changes — memo
  // avoids rebuilding them on every parent re-render of the grid.
  const message = useMemo(
    () =>
      firstPkg
        ? buildOrderMessage({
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
            orderReference: "DGS-XXXXX",
          })
        : `Hi, I'd like to order ${product.title}.`,
    [product.id, product.slug, product.title, product.brand, product.logo, firstPkg?.id, firstPkg?.name, firstPkg?.duration, firstPkg?.price],
  );


  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card hover:border-primary/30 hover:shadow-elegant">
      <Link to="/products/$slug" params={{ slug: product.slug }} className="block">
        <div className="relative aspect-[16/9] overflow-hidden bg-card">
          <ProductLogo
            logo={product.logo}
            alt=""
            width={480}
            imgWidth={480}
            height={270}
            className="absolute inset-0 h-full w-full object-cover"
          />


          {product.badge && (
            <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-gradient-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground shadow-soft">
              {product.badge}
            </span>
          )}
          {product.discountPercentage ? (
            <span className="absolute right-2.5 top-2.5 z-10 rounded-full bg-destructive px-2 py-0.5 text-[10px] font-bold text-destructive-foreground shadow-soft">
              -{product.discountPercentage}%
            </span>
          ) : null}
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
        <div className="mt-1 flex items-center justify-between gap-2">
          <RatingStars rating={product.rating} count={product.reviewCount} />
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-primary">{formatCurrency(product.startingPrice)}</span>
            {product.originalPrice && (
              <span className="text-xs text-muted-foreground line-through">{formatCurrency(product.originalPrice)}</span>
            )}
          </div>
        </div>
        {product.isInstantDelivery && (
          <div className="flex items-center gap-1 text-[11px] text-success"><Zap className="h-3 w-3" /> Instant delivery</div>
        )}

        <div className="mt-auto grid gap-2 pt-3">
          <Button asChild className="w-full" size="sm">
            <Link to="/products/$slug" params={{ slug: product.slug }} aria-label={`View details for ${product.title}`}>View details</Link>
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
});

