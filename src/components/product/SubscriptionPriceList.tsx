import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProductLogo } from "@/components/product/ProductLogo";
import { formatCurrency } from "@/lib/formatCurrency";
import type { SubscriptionPriceEntry } from "@/lib/subscriptionPricing";

const categories = [
  { label: "All", slug: "all" },
  { label: "AI", slug: "ai-subscriptions" },
  { label: "Streaming", slug: "streaming" },
  { label: "Learning", slug: "learning" },
  { label: "Software", slug: "software-licenses" },
];

export function SubscriptionPriceList({ entries }: { entries: SubscriptionPriceEntry[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const filtered = entries.filter(({ product }) =>
    (category === "all" || product.categorySlug === category) &&
    `${product.title} ${product.brand}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1" aria-label="Subscription categories">
          {categories.map((item) => (
            <Button key={item.slug} size="sm" variant={category === item.slug ? "secondary" : "ghost"} aria-pressed={category === item.slug} onClick={() => setCategory(item.slug)}>{item.label}</Button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search subscription prices" placeholder="Search subscriptions" value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" />
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">{filtered.length} subscription listings</p>
      <div className="mt-3 divide-y border-y">
        <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] gap-5 bg-muted/40 px-3 py-3 text-xs font-semibold text-muted-foreground md:grid" aria-hidden="true">
          <span>Product / package</span><span>Listed term</span><span>Package price</span><span>Details</span>
        </div>
        {filtered.map(({ product, package: pkg, term }) => (
          <article key={product.id} className="grid grid-cols-1 gap-3 px-1 py-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center md:gap-5 md:px-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-md border bg-card text-2xl [&_img]:h-full [&_img]:w-full [&_img]:object-contain">
                <ProductLogo logo={product.logo} alt="" width={64} />
              </div>
              <div className="min-w-0">
                <h3 className="break-words text-sm font-semibold">
                  <Link to="/products/$slug" params={{ slug: product.slug }} className="hover:text-primary hover:underline">{product.title}</Link>
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">{pkg.name}{product.category ? ` · ${product.category}` : ""}</p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 text-sm md:block">
              <span className="text-xs text-muted-foreground md:hidden">Listed term</span>
              <span className="text-right md:text-left">{term}</span>
            </div>
            <div className="flex items-start justify-between gap-3 md:block">
              <span className="text-xs text-muted-foreground md:hidden">Starting package</span>
              <div className="text-right md:text-left">
                <p className="text-base font-bold tabular-nums text-primary">{formatCurrency(pkg.price)}</p>
                <p className={`mt-1 text-xs ${product.availability === "out_of_stock" ? "text-destructive" : product.availability === "limited" ? "text-warning" : "text-muted-foreground"}`}>
                  {product.availability === "out_of_stock" ? "Out of stock" : product.availability === "limited" ? "Limited availability" : "Available"}
                </p>
              </div>
            </div>
            <Button asChild variant="outline" size="sm" className="w-full md:w-auto">
              <Link to="/products/$slug" params={{ slug: product.slug }} aria-label={`View packages for ${product.title}`}>View packages <ArrowUpRight className="h-3.5 w-3.5" /></Link>
            </Button>
          </article>
        ))}
        {filtered.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No matching subscription listings.</p>}
      </div>
    </div>
  );
}