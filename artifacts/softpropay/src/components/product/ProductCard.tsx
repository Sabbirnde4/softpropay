import { Link } from "@tanstack/react-router";
import { memo, useMemo } from "react";
import { ShieldCheck, Zap, PackageX } from "lucide-react";
import type { Product } from "@/types";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/formatCurrency";
import { RatingStars } from "@/components/shared/RatingStars";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { ProductLogo } from "@/components/product/ProductLogo";
import { whatsappLink, telegramLink, buildOrderMessage } from "@/lib/generateOrderMessage";

export const ProductCard = memo(function ProductCard({ product }: { product: Product }) {
  const firstPkg = product.packages[0];
  const outOfStock = product.availability === "out_of_stock";
  // Message strings only change when the product identity/price changes — memo
  // avoids rebuilding them on every parent re-render of the grid.
  const message = useMemo(
    () =>
      outOfStock
        ? `Hi, ${product.title} is listed as out of stock. When will it be available again?`
        : firstPkg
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
    [outOfStock, product.id, product.slug, product.title, product.brand, product.logo, firstPkg?.id, firstPkg?.name, firstPkg?.duration, firstPkg?.price],
  );


  return (
    <article className="group flex min-w-0 flex-col self-start overflow-hidden rounded-xl sm:rounded-2xl border border-border/70 bg-card shadow-card hover:border-primary/30 hover:shadow-elegant">
      <Link to="/products/$slug" params={{ slug: product.slug }} className="block" aria-label={product.title}>
        <div className="relative aspect-[2/1] overflow-hidden border-b border-border/40 bg-muted/20">
          <ProductLogo
            logo={product.logo}
            alt=""
            width={480}
            height={270}
            className="absolute inset-0 h-full w-full object-cover"
          />


          {outOfStock ? (
            <span className="absolute left-1.5 top-1.5 z-10 inline-flex items-center gap-1 rounded-full bg-destructive px-2 py-1 text-[10px] font-bold text-destructive-foreground shadow-soft sm:left-2.5 sm:top-2.5 sm:text-xs">
              <PackageX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Out of stock
            </span>
          ) : product.availability === "limited" ? (
            <span className="absolute left-1.5 top-1.5 z-10 rounded-full bg-background px-2 py-1 text-[10px] font-bold text-foreground shadow-soft sm:left-2.5 sm:top-2.5 sm:text-xs">Limited stock</span>
          ) : product.badge && (
            <span className="absolute left-1.5 top-1.5 z-10 max-w-[70%] truncate rounded-full bg-gradient-primary px-1.5 py-0.5 text-[9px] sm:left-2.5 sm:top-2.5 sm:px-2 sm:text-[10px] font-semibold uppercase tracking-wide text-primary-foreground shadow-soft">
              {product.badge}
            </span>
          )}
          {!outOfStock && product.discountPercentage ? (
            <span className="absolute right-1.5 top-1.5 z-10 rounded-full bg-destructive px-1.5 py-0.5 text-[9px] sm:right-2.5 sm:top-2.5 sm:px-2 sm:text-[10px] font-bold text-destructive-foreground shadow-soft">
              -{product.discountPercentage}%
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-col gap-2 p-3 sm:p-4">
        <div className="flex min-w-0 items-center gap-1 text-[10px] font-medium uppercase sm:gap-2 sm:text-xs text-muted-foreground">
          <span className="min-w-0 flex-1 truncate">{product.brand}</span>
          {product.isVerified && (
            <span className="inline-flex shrink-0 items-center gap-1 text-primary">
              <ShieldCheck className="h-3 w-3" />
              <span className="sr-only sm:not-sr-only">Verified</span>
            </span>
          )}
        </div>

        <Link to="/products/$slug" params={{ slug: product.slug }} className="line-clamp-2 text-sm font-semibold leading-snug hover:text-primary sm:text-base">
          {product.title}
        </Link>
        {product.shortDescription.trim() && <p className="hidden text-sm leading-5 text-muted-foreground sm:line-clamp-2">{product.shortDescription}</p>}
        <div className="mt-0.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:mt-1">
          <div className="hidden sm:block"><RatingStars rating={product.rating} count={product.reviewCount} /></div>
          <div className="flex flex-wrap items-baseline gap-1.5 tabular-nums">
            <span className="text-lg font-bold text-primary sm:text-2xl">{formatCurrency(product.startingPrice)}</span>
            {product.originalPrice && (
              <span className="text-xs text-muted-foreground line-through">{formatCurrency(product.originalPrice)}</span>
            )}
          </div>
        </div>
        {!outOfStock && product.isInstantDelivery && (
          <div className="flex items-center gap-1 text-[11px] text-success sm:text-xs"><Zap className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">Instant delivery</span></div>
        )}

        <div className="mt-1 grid grid-cols-2 gap-1.5 border-t border-border/50 pt-3 sm:grid-cols-1 sm:gap-2">
          {outOfStock ? (
            <Button disabled className="col-span-2 h-10 w-full gap-2 px-2 text-sm sm:col-span-1 sm:h-11">
              <PackageX className="h-4 w-4" aria-hidden="true" /> Out of stock
            </Button>
          ) : <Button asChild className="col-span-2 h-10 w-full px-2 text-sm sm:col-span-1 sm:h-11">
            <Link to="/products/$slug" params={{ slug: product.slug }} aria-label={`View details for ${product.title}`}><span className="sm:hidden">View</span><span className="hidden sm:inline">View details</span></Link>
          </Button>}

          <div className="contents sm:grid sm:grid-cols-2 sm:gap-2">
              <Button asChild variant="whatsapp" className="h-10 w-full min-w-0 gap-1.5 px-0 text-sm sm:h-11 sm:px-2">
                <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" aria-label={outOfStock ? `Ask about restocking ${product.title} on WhatsApp` : `Enquire about ${product.title} on WhatsApp`}>
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span className="hidden truncate sm:inline">{outOfStock ? "Ask restock" : "WhatsApp"}</span>
                </a>
              </Button>
              <Button asChild variant="telegram" className="h-10 w-full min-w-0 gap-1.5 px-0 text-sm sm:h-11 sm:px-2">
                <a href={telegramLink(message)} target="_blank" rel="noopener noreferrer" aria-label={outOfStock ? `Ask about restocking ${product.title} on Telegram` : `Enquire about ${product.title} on Telegram`}>
                <TelegramIcon className="h-4 w-4 shrink-0" />
                <span className="hidden truncate sm:inline">{outOfStock ? "Ask restock" : "Telegram"}</span>
                </a>
              </Button>
          </div>

        </div>
      </div>
    </article>
  );
});

