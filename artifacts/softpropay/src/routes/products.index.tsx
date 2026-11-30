import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { fetchProducts, fetchCategories } from "@/data/productsApi";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGridSkeleton } from "@/components/product/ProductCardSkeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, Search, SlidersHorizontal, PackageX } from "lucide-react";
import { RouteError } from "@/components/shared/RouteError";
import { canonicalUrl, getCatalogGraph, jsonLdScript } from "@/lib/schema";


const searchSchema = z.object({
  category: z.string().optional(),
  q: z.string().optional(),
  sort: z.enum(["popular", "price-asc", "price-desc", "rating", "newest"]).optional(),
});

export const Route = createFileRoute("/products/")({
  component: ProductsPage,
  errorComponent: ({ error, reset }) => (
    <RouteError error={error} reset={reset} boundary="products-list" />
  ),
  validateSearch: (search) => searchSchema.parse(search),
  loader: async ({ context }) => {
    // If the backend is briefly unreachable, render the shell and let the
    // client-side queries retry — never 500 the whole page.
    try {
      const [products, categories] = await Promise.all([
        context.queryClient.ensureQueryData({ queryKey: ["products"], queryFn: fetchProducts }),
        context.queryClient.ensureQueryData({ queryKey: ["categories"], queryFn: fetchCategories }),
      ]);
      return { products, categories };
    } catch {
      return { products: [], categories: [] };
    }
  },

  head: ({ loaderData }) => {
    const url = canonicalUrl("/products");
    const title = "All Digital Products & Subscriptions | SoftProPay";
    const description = "Browse all digital products: ChatGPT Plus, Claude Pro, Windows 11 keys, Coursera Plus, and more. Instant delivery in Bangladesh with bKash/Nagad/Rocket.";
    const products = loaderData?.products ?? [];
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [jsonLdScript(getCatalogGraph(products, title, description))],
    };
  },
});


function ProductsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const [q, setQ] = useState(search.q ?? "");
  const [debouncedQ, setDebouncedQ] = useState(search.q ?? "");
  const [category, setCategory] = useState(search.category ?? "all");
  const [brand, setBrand] = useState("all");
  const [sort, setSort] = useState(search.sort ?? "popular");
  const [maxPrice, setMaxPrice] = useState<number | "">("");

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(q.trim());
      navigate({ search: (prev: any) => ({ ...prev, q: q.trim() || undefined }), replace: true });
    }, 250);
    return () => clearTimeout(t);
  }, [q, navigate]);

  const {
    data: products = [],
    isLoading: productsLoading,
    isError: productsError,
    refetch: refetchProducts,
  } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

  const brands = useMemo(() => Array.from(new Set(products.map((p) => p.brand))), [products]);

  const filtered = useMemo(() => {
    let list = products.slice();
    if (debouncedQ) list = list.filter((p) => (p.title + " " + p.brand + " " + p.shortDescription).toLowerCase().includes(debouncedQ.toLowerCase()));
    if (category !== "all") list = list.filter((p) => p.categorySlug === category);
    if (brand !== "all") list = list.filter((p) => p.brand === brand);
    if (maxPrice !== "") list = list.filter((p) => p.startingPrice <= Number(maxPrice));
    switch (sort) {
      case "price-asc": list.sort((a, b) => a.startingPrice - b.startingPrice); break;
      case "price-desc": list.sort((a, b) => b.startingPrice - a.startingPrice); break;
      case "rating": list.sort((a, b) => b.rating - a.rating); break;
      case "newest": list.reverse(); break;
      default: list.sort((a, b) => b.reviewCount - a.reviewCount);
    }
    return list;
  }, [products, debouncedQ, category, brand, sort, maxPrice]);


  const FiltersPanel = (
    <div className="space-y-5">
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Category</label>
        <Select value={category} onValueChange={(v) => { setCategory(v); navigate({ search: (prev: any) => ({ ...prev, category: v === "all" ? undefined : v }) }); }}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Brand</label>
        <Select value={brand} onValueChange={setBrand}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All brands</SelectItem>
            {brands.map((b) => (
              <SelectItem key={b} value={b}>{b}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Max price (৳)</label>
        <Input type="number" placeholder="Any" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value === "" ? "" : Number(e.target.value))} />
      </div>
      <Button variant="outline" className="w-full" onClick={() => { setQ(""); setCategory("all"); setBrand("all"); setMaxPrice(""); navigate({ search: {} }); }}>Reset filters</Button>
    </div>
  );

  return (
    <div className="container-page py-6 sm:py-10">
      <div className="mb-6">
        <nav className="mb-2 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Home</Link> / <span>Products</span>
        </nav>
        <h1 className="text-xl font-bold sm:text-2xl md:text-3xl">All Products</h1>
        <p className="text-sm text-muted-foreground">Authorized digital products, subscriptions and licenses.</p>
      </div>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, brands…" className="pl-9" />
        </div>
        <div className="flex gap-2">
          <Select value={sort} onValueChange={(v) => setSort(v as any)}>
            <SelectTrigger className="w-full sm:w-[180px]"><SlidersHorizontal className="mr-2 h-4 w-4" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="popular">Most popular</SelectItem>
              <SelectItem value="price-asc">Price: Low to high</SelectItem>
              <SelectItem value="price-desc">Price: High to low</SelectItem>
              <SelectItem value="rating">Top rated</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
            </SelectContent>
          </Select>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="lg:hidden"><Filter className="mr-2 h-4 w-4" />Filters</Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="max-h-[85vh] rounded-t-2xl">
              <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
              <div className="pt-4">{FiltersPanel}</div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border bg-card p-4">{FiltersPanel}</div>
        </aside>
        <div className="min-w-0">
          <div className="mb-3 text-sm text-muted-foreground">
            {productsLoading ? "Loading products…" : `${filtered.length} products`}
          </div>
          {productsLoading ? (
            <ProductGridSkeleton count={6} className="product-grid" />
          ) : productsError ? (
            <div role="alert" className="rounded-2xl border border-destructive/40 bg-destructive/5 p-6 text-center">
              <p className="text-sm font-medium text-destructive">Couldn't load products right now.</p>
              <Button onClick={() => refetchProducts()} variant="outline" size="sm" className="mt-3">
                Try again
              </Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="grid place-items-center rounded-2xl border bg-card py-16 text-center">
              <PackageX className="mb-3 h-10 w-10 text-muted-foreground" />
              <div className="font-semibold">No products match your filters</div>
              <p className="mt-1 text-sm text-muted-foreground">Try adjusting your search or reset filters.</p>
            </div>
          ) : (
            <div className="product-grid">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
