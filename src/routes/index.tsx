import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MessageCircle, Wallet, PackageCheck, ShoppingBag, CreditCard, CheckCircle2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGridSkeleton } from "@/components/product/ProductCardSkeleton";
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
  const { data: products = [], isLoading: productsLoading } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const featured = products.filter((p) => p.isFeatured);
  const sellers = products.filter((p) => p.isBestSeller);


  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-bg text-hero-fg">
        <div className="container-page py-10 sm:py-16 md:py-24">
          <div className="mx-auto max-w-4xl text-center">

            <h1 className="mt-6 bg-gradient-to-b from-hero-fg to-hero-muted bg-clip-text text-4xl font-bold leading-[1.1] tracking-tight text-transparent sm:text-5xl md:text-6xl lg:text-7xl">
              Affordable Subscription
              <br className="hidden sm:block" /> Services You Can Trust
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
                  <TelegramIcon className="h-5 w-5" /> Telegram
                </Button>
              </a>
            </div>
          </div>


          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.slice(0, 3).map((p) => (
              <Link key={p.id} to="/products/$slug" params={{ slug: p.slug }}>
                <div className="group relative rounded-3xl border border-hero-border bg-hero-card p-6 hover:border-hero-border-hover hover:bg-hero-card-hover">
                  <div className="mb-6 flex items-start justify-between">
                    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-2xl [&_img]:h-8 [&_img]:w-8 [&_img]:invert">
                      <ProductLogo logo={p.logo} alt={p.title} />
                    </div>
                    <span className="rounded-full border border-success/20 bg-success/10 px-3 py-1 text-xs font-bold text-success">
                      {p.badge || (p.availability === "in_stock" ? "In Stock" : p.availability === "limited" ? "Limited" : "Out of Stock")}
                    </span>
                  </div>
                  <h3 className="mb-2 text-xl font-bold text-hero-fg">{p.title}</h3>
                  <p className="mb-6 line-clamp-2 text-sm text-hero-muted">{p.shortDescription}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-hero-fg">{formatCurrency(p.startingPrice)}</span>
                    <span className="text-sm font-bold text-hero-muted transition-colors group-hover:text-hero-fg">
                      View Details →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold sm:text-2xl md:text-3xl">Shop by category</h2>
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
      <section className="container-page py-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold sm:text-2xl md:text-3xl">Popular products</h2>
            <p className="text-sm text-muted-foreground">Trusted picks from our catalog.</p>
          </div>
          <Link to="/products" className="text-sm font-medium text-primary hover:underline">View all</Link>
        </div>
        {productsLoading ? (
          <ProductGridSkeleton count={8} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {featured.slice(0, 8).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Best sellers */}
      <section className="container-page py-8">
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

      {/* How ordering works */}
      <section className="border-y bg-gradient-to-b from-muted/30 via-background to-muted/30 py-14 sm:py-20">
        <div className="container-page">
          <div className="mb-10 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              How it works
            </span>
            <h2 className="mt-4 text-2xl font-bold sm:text-3xl md:text-4xl">Order in 6 simple steps</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
              Simple, direct and fully guided over WhatsApp or Telegram. Delivery within 10 minutes.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((s, idx) => (
              <div
                key={s.title}
                className="group relative overflow-hidden rounded-2xl border bg-card p-6 shadow-sm transition hover:border-primary/40 hover:shadow-md"
              >
                <div className="pointer-events-none absolute -right-3 -top-5 text-[80px] font-black leading-none text-primary/5 transition group-hover:text-primary/10">
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <div className="relative">
                  <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-elegant">
                    <s.icon className="h-6 w-6" />
                  </div>
                  <div className="mb-1 text-[11px] font-bold uppercase tracking-widest text-primary">
                    Step {idx + 1}
                  </div>
                  <h3 className="text-base font-bold sm:text-lg">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href={`https://wa.me/${siteConfig.whatsappNumber}`} target="_blank" rel="noreferrer">
              <Button variant="whatsapp" size="lg" className="w-full gap-2 sm:w-auto">
                <WhatsAppIcon className="h-5 w-5" /> Start on WhatsApp
              </Button>
            </a>
            <a href={`https://t.me/${siteConfig.telegramUsername}`} target="_blank" rel="noreferrer">
              <Button variant="telegram" size="lg" className="w-full gap-2 sm:w-auto">
                <TelegramIcon className="h-5 w-5" /> Start on Telegram
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-page py-12">
        <div className="mb-6 text-center">
          <h2 className="text-xl font-bold sm:text-2xl md:text-3xl">Frequently asked questions</h2>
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
      <p className="pb-8 text-center text-xs text-muted-foreground">{products.length} products in catalog</p>

    </div>
  );
}
