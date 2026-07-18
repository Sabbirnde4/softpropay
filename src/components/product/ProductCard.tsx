import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import type { Product } from "@/types";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/formatCurrency";
import { ProductLogo } from "@/components/product/ProductLogo";
import { generateOrderReference } from "@/lib/formatCurrency";

export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card hover:border-primary/30 hover:shadow-elegant">
      <Link to="/products/$slug" params={{ slug: product.slug }} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-accent via-accent/60 to-muted">
          <div aria-hidden className="absolute inset-0 flex items-center justify-center p-6 text-6xl [&_img]:h-full [&_img]:w-full [&_img]:object-contain">
            <ProductLogo logo={product.logo} alt={product.title} className="max-h-full max-w-full object-contain" />
          </div>
          {product.badge && (
            <span className="absolute left-3 top-3 z-10 rounded-full bg-gradient-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground shadow-soft">
              {product.badge}
            </span>
          )}
          {product.discountPercentage ? (
            <span className="absolute right-3 top-3 z-10 rounded-full bg-destructive px-2.5 py-1 text-[10px] font-bold text-destructive-foreground shadow-soft">
              -{product.discountPercentage}%
            </span>
          ) : null}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <Link
          to="/products/$slug"
          params={{ slug: product.slug }}
          className="line-clamp-2 text-sm font-semibold hover:text-primary sm:text-base"
        >
          {product.title}
        </Link>

        <div className="flex items-baseline gap-1.5">
          <span className="text-lg font-bold text-primary">{formatCurrency(product.startingPrice)}</span>
          {product.originalPrice && (
            <span className="text-xs text-muted-foreground line-through">{formatCurrency(product.originalPrice)}</span>
          )}
          {product.isVerified && (
            <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-primary">
              <ShieldCheck className="h-3 w-3" />
              <span className="hidden sm:inline">Verified</span>
            </span>
          )}
        </div>

        <div className="mt-auto pt-2">
          <Button asChild className="w-full" size="sm">
            <Link to="/products/$slug" params={{ slug: product.slug }}>View details</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export { generateOrderReference };
