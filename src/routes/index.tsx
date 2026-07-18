import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MessageCircle, Wallet, PackageCheck, ShoppingBag, CreditCard, CheckCircle2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductLogo } from "@/components/product/ProductLogo";
import { fetchProducts, fetchCategories } from "@/data/productsApi";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { siteConfig } from "@/config/siteConfig";
import { formatCurrency } from "@/lib/formatCurrency";
import * as Icons from "lucide-react";
import { faqs } from "@/data/faqs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const Route = createFileRoute("/")({
  component: HomePage,
});


const steps = [
  { icon: ShoppingBag, title: "Select a product", desc: "Browse authorized digital products and pick one." },
  { icon: PackageCheck, title: "Choose a package", desc: "Select the duration or plan that fits you." },
  { icon: MessageCircle, title: "Order on WhatsApp / Telegram", desc: "Send the pre-filled order message with one tap." },
  { icon: Wallet, title: "Get Send Money instructions", desc: "Receive our payment number and total." },
  { icon: CreditCard, title: "Submit payment proof", desc: "Share the Transaction ID and screenshot." },
  { icon: CheckCircle2, title: "Receive your product", desc: "We verify and deliver via WhatsApp, Telegram or email." },
];

function HomePage() {
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const featured = products.filter((p) => p.isFeatured);
  const sellers = products.filter((p) => p.isBestSeller);


  const bento = featured.slice(0, 3);

  return (
    <div>
      {/* Hero — split editorial + bento featured stack */}
      <section className="relative overflow-hidden bg-hero-bg text-hero-fg">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
        <div className="container-page relative py-16 md:py-24">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            {/* Left column — editorial */}
            <div className="flex flex-col justify-center lg:col-span-7">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-hero-border bg-hero-card px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                <span className="inline-flex h-2 w-2 rounded-full bg-success" />
                Official Authorized Distributor
              </div>

              <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-hero-fg sm:text-6xl lg:text-7xl">
                Affordable Subscription <br className="hidden sm:block" />
                Services <span className="text-primary">You Can Trust.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-hero-muted md:text-lg">
                {siteConfig.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/products">
                  <Button size="xl" className="gap-2 rounded-xl uppercase tracking-wide">
                    Browse Products <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <a href={`https://wa.me/${siteConfig.whatsappNumber}`} target="_blank" rel="noreferrer">
                  <Button variant="whatsappOutline" size="xl" className="gap-2 rounded-xl">
                    <WhatsAppIcon className="h-5 w-5" /> WhatsApp
                  </Button>
                </a>
                <a href={`https://t.me/${siteConfig.telegramUsername}`} target="_blank" rel="noreferrer">
                  <Button variant="telegramOutline" size="xl" className="gap-2 rounded-xl">
                    <TelegramIcon className="h-5 w-5" /> Telegram
                  </Button>
                </a>
              </div>
            </div>

            {/* Right column — bento featured stack */}
            <div className="grid min-h-[440px] grid-cols-2 grid-rows-[1fr_1fr_auto] gap-4 lg:col-span-5">
              {bento[0] && (
                <Link
                  to="/products/$slug"
                  params={{ slug: bento[0].slug }}
                  className="group relative col-span-1 row-span-1 flex flex-col justify-between overflow-hidden rounded-3xl border border-hero-border bg-hero-card p-6 hover:border-primary/50"
                >
                  <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/20 blur-3xl" />
                  <div className="relative">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Premium</p>
                    <h3 className="mt-2 text-lg font-bold leading-tight text-hero-fg">{bento[0].title}</h3>
                  </div>
                  <div className="relative flex items-end justify-between">
                    <span className="text-sm font-bold text-hero-fg">{formatCurrency(bento[0].startingPrice)}</span>
                    <div className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-hero-fg group-hover:bg-primary">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </Link>
              )}
              {bento[1] && (
                <Link
                  to="/products/$slug"
                  params={{ slug: bento[1].slug }}
                  className="group relative col-span-1 row-span-1 flex flex-col justify-between overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground"
                >
                  <div className="absolute right-4 top-4 font-heading text-4xl font-black italic text-white/25">01</div>
                  <p className="relative text-[10px] font-bold uppercase tracking-widest text-white/70">Featured</p>
                  <div className="relative">
                    <h3 className="text-lg font-bold leading-tight">{bento[1].title}</h3>
                    <div className="mt-3 flex items-end justify-between">
                      <span className="text-sm font-bold">{formatCurrency(bento[1].startingPrice)}</span>
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </Link>
              )}
              {bento[2] && (
                <Link
                  to="/products/$slug"
                  params={{ slug: bento[2].slug }}
                  className="group relative col-span-2 row-span-1 flex items-center justify-between overflow-hidden rounded-3xl border border-hero-border bg-hero-card p-6 hover:border-primary/50"
                >
                  <div className="min-w-0 max-w-[60%]">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-hero-muted">Editor's Pick</p>
                    <h3 className="mt-2 truncate text-xl font-bold text-hero-fg">{bento[2].title}</h3>
                    <p className="mt-1 line-clamp-1 text-xs text-hero-muted">{bento[2].shortDescription}</p>
                    <div className="mt-3 inline-flex items-center gap-2 border-b border-primary pb-0.5 text-xs font-bold text-primary">
                      View details <ArrowRight className="h-3 w-3" />
                    </div>
                  </div>
                  <div className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl bg-secondary [&_img]:h-14 [&_img]:w-14 [&_img]:object-contain">
                    <ProductLogo logo={bento[2].logo} alt={bento[2].title} />
                  </div>
                </Link>
              )}
            </div>
          </div>

          {/* Trust bar */}
          <div className="mt-16 border-t border-hero-border pt-8">
            <p className="text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-hero-muted/70">
              Authorized Service Provider For
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-8 opacity-60 md:gap-16">
              {["OpenAI", "Microsoft", "Anthropic", "Adobe", "JetBrains"].map((brand) => (
                <span key={brand} className="text-lg font-bold tracking-tight text-hero-fg md:text-xl">
                  {brand}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Shop by category</h2>
            <p className="text-sm text-muted-foreground">Find the right digital product fast.</p>
          </div>
          <Link to="/products" className="text-sm font-medium text-primary hover:underline">View all</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => {
            const Icon = (Icons as any)[c.icon] ?? Icons.Package;
            return (
              <Link
                key={c.id}
                to="/products"
                search={{ category: c.slug }}
                className="group flex flex-col items-center gap-2 rounded-xl border bg-card p-4 text-center transition hover:border-primary/50 hover:bg-accent"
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
      <section className="container-page py-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Popular products</h2>
            <p className="text-sm text-muted-foreground">Trusted picks from our catalog.</p>
          </div>
          <Link to="/products" className="text-sm font-medium text-primary hover:underline">View all</Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {featured.slice(0, 8).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Best sellers */}
      <section className="container-page py-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Best sellers</h2>
            <p className="text-sm text-muted-foreground">Customer favorites this month.</p>
          </div>
          <Link to="/products" className="text-sm font-medium text-primary hover:underline">View all</Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {sellers.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* How ordering works */}
      <section className="border-y bg-muted/40 py-12">
        <div className="container-page">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold sm:text-3xl">How ordering works</h2>
            <p className="mt-2 text-sm text-muted-foreground">Simple, direct and fully guided over WhatsApp or Telegram.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((s, idx) => (
              <div key={s.title} className="rounded-2xl border bg-card p-5">
                <div className="mb-3 flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Step {idx + 1}</div>
                </div>
                <div className="font-semibold">{s.title}</div>
                <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-page py-12">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">Frequently asked questions</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            <Link to="/faq" className="text-primary hover:underline">See all answers</Link>
          </p>
        </div>
        <div className="mx-auto max-w-3xl">
          <Accordion type="single" collapsible>
            {faqs.slice(0, 6).map((f) => (
              <AccordionItem key={f.id} value={f.id}>
                <AccordionTrigger className="text-left">{f.question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page pb-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-primary p-8 text-center text-primary-foreground shadow-elegant sm:p-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="relative">
            <h2 className="text-2xl font-bold sm:text-3xl">Need help choosing?</h2>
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
      <p className="pb-8 text-center text-xs text-muted-foreground">{products.length} products in catalog</p>

    </div>
  );
}
