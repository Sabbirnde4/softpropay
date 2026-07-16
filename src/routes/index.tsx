import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MessageCircle, Wallet, PackageCheck, Sparkles, ShoppingBag, CreditCard, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/ProductCard";
import { products, featuredProducts, bestSellers } from "@/data/products";
import { categories } from "@/data/categories";
import { TrustBadges } from "@/components/shared/TrustBadges";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { siteConfig } from "@/config/siteConfig";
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
  const featured = featuredProducts();
  const sellers = bestSellers();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-accent/40 via-background to-background">
        <div className="container-page grid gap-10 py-12 md:grid-cols-2 md:items-center md:py-20">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Authorized digital products · Manual Send Money
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
              Premium Digital Products, Delivered with Trusted Support
            </h1>
            <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
              {siteConfig.description}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link to="/products" className="w-full sm:w-auto">
                <Button size="lg" className="w-full gap-2 sm:w-auto">
                  Browse Products <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href={`https://wa.me/${siteConfig.whatsappNumber}`} target="_blank" rel="noreferrer" className="w-full sm:w-auto">
                <Button variant="whatsapp" size="lg" className="w-full gap-2 sm:w-auto">
                  <WhatsAppIcon className="h-5 w-5" /> Order via WhatsApp
                </Button>
              </a>
              <a href={`https://t.me/${siteConfig.telegramUsername}`} target="_blank" rel="noreferrer" className="w-full sm:w-auto">
                <Button variant="telegram" size="lg" className="w-full gap-2 sm:w-auto">
                  <TelegramIcon className="h-5 w-5" /> Telegram
                </Button>
              </a>
            </div>
            <div className="mt-8">
              <TrustBadges />
            </div>
          </div>
          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              {featured.slice(0, 4).map((p, i) => (
                <div
                  key={p.id}
                  className={`rounded-2xl border bg-card p-5 shadow-sm ${i % 2 === 1 ? "mt-8" : ""}`}
                >
                  <div className="text-4xl">{p.logo}</div>
                  <div className="mt-3 text-xs font-medium text-muted-foreground">{p.brand}</div>
                  <div className="text-sm font-semibold leading-tight">{p.title}</div>
                  <div className="mt-2 text-primary font-bold">৳{p.startingPrice.toLocaleString()}</div>
                </div>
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
        <div className="rounded-3xl border bg-gradient-to-br from-primary to-secondary p-8 text-center text-primary-foreground sm:p-12">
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
      </section>
      <p className="pb-8 text-center text-xs text-muted-foreground">Demo product data shown for illustration. Prices and stock may not reflect live inventory.</p>
      <span>{products.length} products in catalog</span>
    </div>
  );
}
