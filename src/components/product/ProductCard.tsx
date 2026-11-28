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
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card hover:border-primary/30 hover:shadow-elegant">
      <Link to="/products/$slug" params={{ slug: product.slug }} className="block" aria-label={product.title}>
        <div className="relative aspect-[16/9] overflow-hidden bg-card">
          <ProductLogo
            logo={product.logo}
            alt=""
            width={480}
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

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex min-w-0 items-center gap-2 text-xs font-medium uppercase text-muted-foreground">
          <span className="min-w-0 flex-1 truncate">{product.brand}</span>
          {product.isVerified && (
            <span className="inline-flex shrink-0 items-center gap-1 text-primary">
              <ShieldCheck className="h-3 w-3" />
              <span>Verified</span>
            </span>
          )}
        </div>

        <Link to="/products/$slug" params={{ slug: product.slug }} className="line-clamp-2 text-lg font-semibold leading-snug hover:text-primary">
          {product.title}
        </Link>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{product.shortDescription}</p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <RatingStars rating={product.rating} count={product.reviewCount} />
          <div className="flex flex-wrap items-baseline gap-1.5 tabular-nums">
            <span className="text-2xl font-bold text-primary">{formatCurrency(product.startingPrice)}</span>
            {product.originalPrice && (
              <span className="text-xs text-muted-foreground line-through">{formatCurrency(product.originalPrice)}</span>
            )}
          </div>
        </div>
        {product.isInstantDelivery && (
          <div className="flex items-center gap-1 text-xs text-success"><Zap className="h-3.5 w-3.5" /> Instant delivery</div>
        )}

        <div className="mt-auto grid gap-2 pt-3">
          <Button asChild className="h-11 w-full">
            <Link to="/products/$slug" params={{ slug: product.slug }} aria-label={`View details for ${product.title}`}>View details</Link>
          </Button>

          <div className="grid grid-cols-2 gap-2">
              <Button asChild variant="whatsapp" className="h-11 min-w-0 w-full gap-1.5 px-2 text-sm">
                <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" aria-label={`Enquire about ${product.title} on WhatsApp`}>
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span className="truncate">WhatsApp</span>
                </a>
              </Button>
              <Button asChild variant="telegram" className="h-11 min-w-0 w-full gap-1.5 px-2 text-sm">
                <a href={telegramLink(message)} target="_blank" rel="noopener noreferrer" aria-label={`Enquire about ${product.title} on Telegram`}>
                <TelegramIcon className="h-4 w-4 shrink-0" />
                <span className="truncate">Telegram</span>
                </a>
              </Button>
          </div>

        </div>
      </div>
    </article>
  );
});

