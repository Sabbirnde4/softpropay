import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Search, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGridSkeleton } from "@/components/product/ProductCardSkeleton";
import { RouteError } from "@/components/shared/RouteError";

import { fetchProducts, fetchCategories } from "@/data/productsApi";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { siteConfig } from "@/config/siteConfig";
import { HomeHero } from "@/components/home/HomeHero";
import { canonicalUrl, getPageGraph, jsonLdScript, ENTITY_IDS } from "@/lib/schema";


export const Route = createFileRoute("/")({
  component: HomePage,
  errorComponent: ({ error, reset }) => (
    <RouteError error={error} reset={reset} boundary="home" />
  ),
  head: () => {
    const url = canonicalUrl("/");
    const title = "SoftProPay — Buy ChatGPT, Claude & Windows in BD";
    const description = "Trusted Bangladesh store for ChatGPT Plus, Claude Pro, Windows 11, Coursera Plus and more. Instant digital delivery. Pay via bKash, Nagad, Rocket.";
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
      scripts: [jsonLdScript(getPageGraph("/", title, description, "WebPage", ENTITY_IDS.store))],
    };
  },
});



const subscribeToHydration = () => () => {};
const clientHydrationSnapshot = () => true;
const serverHydrationSnapshot = () => false;

function HomePage() {
  // Keep the initial shell independent of remote catalog requests. Start these
  // queries after hydration instead of transferring pending server promises,
  // which can be cancelled when the server finishes or a preview probe aborts.
  const hasHydrated = useSyncExternalStore(
    subscribeToHydration,
    clientHydrationSnapshot,
    serverHydrationSnapshot,
  );
  const productsQuery = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
    enabled: hasHydrated,
  });
  const products = hasHydrated ? productsQuery.data ?? [] : [];
  const productsLoading = !hasHydrated || productsQuery.isLoading;
  const productsError = hasHydrated && productsQuery.isError;
  const refetchProducts = productsQuery.refetch;

  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const visibleProducts = useMemo(
    () => (term ? products.filter((p) => `${p.title} ${p.brand} ${p.shortDescription} ${p.categorySlug}`.toLowerCase().includes(term)) : products),
    [products, term],
  );

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    enabled: hasHydrated,
  });
  const categories = hasHydrated ? categoriesQuery.data ?? [] : [];


  return (
    <div>
      <HomeHero categories={categories} products={products} categoriesLoading={!hasHydrated || categoriesQuery.isLoading} />

      {/* Full catalog */}
      <section className="container-page py-10 sm:py-12">
        <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <h2 className="text-xl font-bold sm:text-2xl md:text-3xl">All products</h2>
            <p className="text-sm text-muted-foreground">Browse every available digital product.</p>
          </div>
          <p className="shrink-0 text-sm text-muted-foreground">
            {productsLoading ? "Loading products…" : term ? `${visibleProducts.length} of ${products.length} products` : `${products.length} products`}
          </p>
        </div>
        <form role="search" onSubmit={(e) => e.preventDefault()} className="mb-6 flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, e.g. ChatGPT, Canva, Windows"
              aria-label="Search products"
              className="h-11 w-full appearance-none rounded-xl border bg-card pl-9 pr-9 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-cancel-button]:hidden text-sm outline-hidden focus:border-primary focus:ring-3 focus:ring-primary/20"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Button type="submit" size="lg" className="h-11 shrink-0 gap-2">
            <Search className="h-4 w-4" aria-hidden="true" /> Search
          </Button>
        </form>
        {productsLoading ? (
          <ProductGridSkeleton count={8} className="product-grid" />
        ) : productsError ? (
          <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-6 text-center">
            <p className="text-sm font-medium text-destructive">Couldn't load products right now.</p>
            <Button onClick={() => refetchProducts()} variant="outline" size="sm" className="mt-3">Try again</Button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
            No products are available right now.
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
            <p className="break-words">No products match “{query.trim()}”.</p>
            <Button variant="outline" size="sm" onClick={() => setQuery("")}>Reset search</Button>
          </div>
        ) : (
          <div className="product-grid">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="container-page pb-16 cv-auto">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-primary p-8 text-center text-primary-foreground shadow-elegant sm:p-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="relative">
            <h2 className="text-xl font-bold sm:text-2xl md:text-3xl">Need help choosing?</h2>
            <p className="mx-auto mt-2 max-w-xl text-primary-foreground/90">
              Message us on WhatsApp or Telegram — we'll help you pick the right plan and complete your order safely.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <a href={`https://wa.me/${siteConfig.whatsappNumber}`} target="_blank" rel="noreferrer">
                <Button variant="whatsapp" size="lg" className="w-full gap-2 sm:w-auto">
                  <WhatsAppIcon className="h-5 w-5" /> Message on WhatsApp
                </Button>
              </a>
              <a href={`https://t.me/${siteConfig.telegramUsername}`} target="_blank" rel="noreferrer">
                <Button variant="telegram" size="lg" className="w-full gap-2 sm:w-auto">
                  <TelegramIcon className="h-5 w-5" /> Message on Telegram
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
