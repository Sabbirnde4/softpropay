import type { Product } from "@/types";
import { getProductAnswerFacts } from "@/lib/productAnswer";
import { formatLastChecked } from "@/lib/productFaqs";
import { Button } from "@/components/ui/button";
import { ArrowDown } from "lucide-react";

export function ProductDirectAnswer({ product }: { product: Product }) {
  const { cheapestPackage, available, details } = getProductAnswerFacts(product);
  const price = cheapestPackage
    ? new Intl.NumberFormat("en-BD", { style: "currency", currency: product.currency || "BDT", maximumFractionDigits: 2 }).format(cheapestPackage.price)
    : null;

  return (
    <section aria-labelledby="product-answer-heading" className="mt-5 border-t border-border pt-5">
      <h2 id="product-answer-heading" className="text-sm font-semibold">What does {product.title} cost?</h2>
      {product.shortDescription.trim() && (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{product.shortDescription}</p>
      )}
      <p className="mt-2 text-sm leading-relaxed">
        {price && cheapestPackage ? (
          <>{product.title} starts at <strong>{price}</strong> for the {cheapestPackage.name} package. </>
        ) : null}
        {!available ? "Currently out of stock." : product.availability === "limited" ? "Limited availability." : "Available to order."}
      </p>
      {details.length > 0 && (
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
          {details.map(({ label, value }) => (
            <div key={label} className="min-w-0 max-w-full">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 break-words font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {formatLastChecked(product.updatedAt) && (
        <p className="mt-3 text-xs text-muted-foreground">
          Prices last checked: <time dateTime={product.updatedAt}>{formatLastChecked(product.updatedAt)}</time>
        </p>
      )}
      <Button asChild variant="link" size="sm" className="mt-2 h-auto px-0">
        <a href="#product-packages">View packages <ArrowDown className="h-3.5 w-3.5" /></a>
      </Button>
    </section>
  );
}