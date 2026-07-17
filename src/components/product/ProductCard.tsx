import { Link } from "@tanstack/react-router";
import type { Product } from "@/types";
import { Button } from "@/components/ui/button";
import { formatCurrency, generateOrderReference } from "@/lib/formatCurrency";

export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-colors hover:border-foreground/20">
      <Link to="/products/$slug" params={{ slug: product.slug }} className="block">
        <div className="flex aspect-[5/3] items-center justify-center bg-muted/40 text-5xl">
          <span aria-hidden>{product.logo}</span>
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {product.brand}
        </div>
        <Link
          to="/products/$slug"
          params={{ slug: product.slug }}
          className="line-clamp-2 text-sm font-semibold hover:text-primary sm:text-base"
        >
          {product.title}
        </Link>
        <div className="mt-1 text-lg font-semibold text-foreground">
          {formatCurrency(product.startingPrice)}
        </div>
        <div className="mt-auto pt-3">
          <Link to="/products/$slug" params={{ slug: product.slug }}>
            <Button variant="outline" className="w-full" size="sm">View details</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export { generateOrderReference };
