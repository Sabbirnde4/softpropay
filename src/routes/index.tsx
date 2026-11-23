import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, KeyRound, GraduationCap, Palette, Code2, Cloud, Package, type LucideIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGridSkeleton } from "@/components/product/ProductCardSkeleton";
import { RouteError } from "@/components/shared/RouteError";

import { fetchHomeProducts, fetchCategories } from "@/data/productsApi";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { siteConfig } from "@/config/siteConfig";

// Explicit icon map — avoids `import * as Icons from "lucide-react"`, which would
// pull ~1,500 icons into the homepage bundle (huge parse/eval cost on first paint).
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Sparkles,
  KeyRound,
  GraduationCap,
  Palette,
  Code2,
  Cloud,
};

export const Route = createFileRoute("/")({
  component: HomePage,
  errorComponent: ({ error, reset }) => (
    <RouteError error={error} reset={reset} boundary="home" />
  ),
  loader: async ({ context }) => {
    // Await both so the SSR HTML and the client's first render see the same data
    // (fire-and-forget prefetch causes hydration mismatches — the server renders
    // empty lists while the client hydrates with cached data).
    // If the backend is briefly unreachable, render the shell with no data and
    // let the client-side query retry — never 500 the whole page.
    try {
      const [home, categories] = await Promise.all([
        context.queryClient.ensureQueryData({ queryKey: ["home-products"], queryFn: fetchHomeProducts }),
        context.queryClient.ensureQueryData({ queryKey: ["categories"], queryFn: fetchCategories }),
      ]);
      // Returned to the client so the hydrating render starts from the same data
      // the server rendered (the query cache itself is not dehydrated).
      return { home, categories };
    } catch {
      return { home: null, categories: [] };
    }
  },

  head: () => {
    const url = "https://softpropay.lovable.app/";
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
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
});



function HomePage() {
  const initial = Route.useLoaderData();
  const { data: home, isLoading: productsLoading, isError: productsError, refetch: refetchProducts } = useQuery({
    queryKey: ["home-products"],
    queryFn: fetchHomeProducts,
    // When SSR failed (loader returned null), don't seed initialData so the
    // client fetches fresh data instead of showing an empty page.
    initialData: initial?.home ?? undefined,
    staleTime: 60_000,
  });

  const products = home?.products ?? [];
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    initialData: initial?.categories,
  });
  const featured = products.filter((p) => p.isFeatured);
  const sellers = products.filter((p) => p.isBestSeller);


  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-bg text-hero-fg">
        <div className="container-page py-10 sm:py-16 md:py-24">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl md:text-5xl">
              Affordable Subscription Services You Can Trust
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-hero-muted md:text-xl">
              {siteConfig.description}
            </p>


            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link to="/products">
                <Button size="xl" className="gap-2 bg-hero-primary text-hero-primary-foreground hover:bg-hero-primary/90">
                  Browse All Products <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href={`https://wa.me/${siteConfig.whatsappNumber}`} target="_blank" rel="noreferrer">
                <Button variant="whatsappOutline" size="xl" className="gap-2">
                  <WhatsAppIcon className="h-5 w-5" /> Order via WhatsApp
                </Button>
              </a>
              <a href={`https://t.me/${siteConfig.telegramUsername}`} target="_blank" rel="noreferrer">
                <Button variant="telegramOutline" size="xl" className="gap-2">
                  <TelegramIcon className="h-5 w-5" /> Order via Telegram
                </Button>
              </a>
              <a href={siteConfig.whatsappGroupUrl} target="_blank" rel="noreferrer">
                <Button variant="ghost" size="xl" className="gap-2 border border-whatsapp/40 text-hero-muted hover:bg-whatsapp/10 hover:text-whatsapp">
                  <WhatsAppIcon className="h-5 w-5 text-whatsapp" /> WhatsApp Support Group
                </Button>
              </a>
              <a href={siteConfig.telegramGroupUrl} target="_blank" rel="noreferrer">
                <Button variant="ghost" size="xl" className="gap-2 border border-telegram/40 text-hero-muted hover:bg-telegram/10 hover:text-telegram">
                  <TelegramIcon className="h-5 w-5 text-telegram" /> Telegram Support Group
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-12 cv-auto">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold sm:text-2xl md:text-3xl">Shop by category</h2>
            <p className="text-sm text-muted-foreground">Find the right digital product fast.</p>
          </div>
          <Link to="/products" className="text-sm font-medium text-primary hover:underline">View all</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => {
            const Icon = CATEGORY_ICONS[c.icon] ?? Package;
            return (
              <Link
                key={c.id}
                to="/products"
                search={{ category: c.slug }}
                className="group flex flex-col items-center gap-2 rounded-xl border bg-card p-3 text-center transition hover:border-primary/50 hover:bg-accent sm:p-4"
              >
                <div className="grid h-11 w-11 place-items-center rounded-lg bg-accent text-accent-foreground group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="text-sm font-semibold">{c.name}</div>
                <div className="line-clamp-2 text-[11px] text-muted-foreground">{c.description}</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular */}
      <section className="container-page py-8 cv-auto">

        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold sm:text-2xl md:text-3xl">Popular products</h2>
            <p className="text-sm text-muted-foreground">Trusted picks from our catalog.</p>
          </div>
          <Link to="/products" className="text-sm font-medium text-primary hover:underline">View all</Link>
        </div>
        {productsLoading ? (
          <ProductGridSkeleton count={8} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" />
        ) : productsError ? (
          <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-6 text-center">
            <p className="text-sm font-medium text-destructive">Couldn't load products right now.</p>
            <Button onClick={() => refetchProducts()} variant="outline" size="sm" className="mt-3">Try again</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {featured.slice(0, 8).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Best sellers */}
      <section className="container-page py-8 cv-auto">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold sm:text-2xl md:text-3xl">Best sellers</h2>
            <p className="text-sm text-muted-foreground">Customer favorites this month.</p>
          </div>
          <Link to="/products" className="text-sm font-medium text-primary hover:underline">View all</Link>
        </div>
        {productsLoading ? (
          <ProductGridSkeleton count={4} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sellers.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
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
      <p className="pb-8 text-center text-xs text-muted-foreground">{home?.total ?? products.length} products in catalog</p>

    </div>
  );
}
