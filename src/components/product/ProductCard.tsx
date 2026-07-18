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
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-elegant">
      <Link to="/products/$slug" params={{ slug: product.slug }} className="block">
        <div className="relative flex aspect-[5/3] items-center justify-center overflow-hidden bg-gradient-to-br from-accent via-accent/60 to-muted text-6xl">
          <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ background: "radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--primary) 18%, transparent), transparent 70%)" }} />
          <span aria-hidden className="relative transition-transform duration-500 group-hover:scale-110 [&_img]:h-16 [&_img]:w-16"><ProductLogo logo={product.logo} alt={product.title} /></span>
          {product.badge && (
            <span className="absolute left-3 top-3 rounded-full bg-gradient-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground shadow-soft">
              {product.badge}
            </span>
          )}
          {product.discountPercentage ? (
            <span className="absolute right-3 top-3 rounded-full bg-destructive px-2.5 py-1 text-[10px] font-bold text-destructive-foreground shadow-soft">
              -{product.discountPercentage}%
            </span>
          ) : null}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          <span>{product.brand}</span>
          {product.isVerified && (
            <span className="inline-flex items-center gap-1 text-primary"><ShieldCheck className="h-3 w-3" /> Verified</span>
          )}
        </div>
        <Link to="/products/$slug" params={{ slug: product.slug }} className="line-clamp-2 text-sm font-semibold hover:text-primary sm:text-base">
          {product.title}
        </Link>
        <p className="line-clamp-2 text-xs text-muted-foreground">{product.shortDescription}</p>
        <RatingStars rating={product.rating} count={product.reviewCount} className="mt-1" />
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-lg font-bold text-primary">{formatCurrency(product.startingPrice)}</span>
          {product.originalPrice && (
            <span className="text-xs text-muted-foreground line-through">{formatCurrency(product.originalPrice)}</span>
          )}
        </div>
        {product.isInstantDelivery && (
          <div className="flex items-center gap-1 text-[11px] text-success"><Zap className="h-3 w-3" /> Instant delivery</div>
        )}

        <div className="mt-auto grid gap-2 pt-3">
          <Link to="/products/$slug" params={{ slug: product.slug }}>
            <Button className="w-full" size="sm">View details</Button>
          </Link>
          <div className="grid grid-cols-2 gap-2">
            <a href={whatsappLink(message)} target="_blank" rel="noreferrer">
              <Button variant="whatsapp" size="sm" className="w-full gap-1.5">
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp
              </Button>
            </a>
            <a href={telegramLink(message)} target="_blank" rel="noreferrer">
              <Button variant="telegram" size="sm" className="w-full gap-1.5">
                <TelegramIcon className="h-4 w-4" /> Telegram
              </Button>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export { generateOrderReference };
