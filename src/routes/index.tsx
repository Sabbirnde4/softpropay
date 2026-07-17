import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ShoppingBag, MessageCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/ProductCard";
import { featuredProducts } from "@/data/products";
import { categories } from "@/data/categories";
import * as Icons from "lucide-react";
import { faqs } from "@/data/faqs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { siteConfig } from "@/config/siteConfig";

export const Route = createFileRoute("/")({
  component: HomePage,
});

const steps = [
  { icon: ShoppingBag, title: "Choose a product", desc: "Browse the catalog and pick a plan." },
  { icon: MessageCircle, title: "Message us", desc: "Order via WhatsApp or Telegram." },
  { icon: CheckCircle2, title: "Get delivered", desc: "Pay by Send Money and receive your product." },
];

function HomePage() {
  const featured = featuredProducts();

  return (
    <div>
      {/* Hero */}
      <section className="border-b">
        <div className="container-page py-16 sm:py-24 text-center">
          <h1 className="mx-auto max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl md:text-5xl">
            Authorized digital products, delivered simply.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground">
            {siteConfig.description}
          </p>
          <div className="mt-8 flex justify-center">
            <Link to="/products">
              <Button size="lg" className="gap-2">
                Browse products <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-14">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-xl font-semibold sm:text-2xl">Categories</h2>
          <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => {
            const Icon = (Icons as any)[c.icon] ?? Icons.Package;
            return (
              <Link
                key={c.id}
                to="/products"
                search={{ category: c.slug }}
                className="flex flex-col items-center gap-2 rounded-xl border bg-card p-4 text-center transition hover:border-foreground/20"
              >
                <Icon className="h-5 w-5 text-muted-foreground" />
                <div className="text-sm font-medium">{c.name}</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular */}
      <section className="container-page py-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-xl font-semibold sm:text-2xl">Popular products</h2>
          <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {featured.slice(0, 8).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* How ordering works */}
      <section className="border-t py-14 mt-8">
        <div className="container-page">
          <h2 className="text-center text-xl font-semibold sm:text-2xl">How ordering works</h2>
          <div className="mx-auto mt-8 grid max-w-4xl gap-6 sm:grid-cols-3">
            {steps.map((s, idx) => (
              <div key={s.title} className="text-center">
                <div className="mx-auto grid h-10 w-10 place-items-center rounded-full border text-sm font-semibold">
                  {idx + 1}
                </div>
                <div className="mt-3 font-medium">{s.title}</div>
                <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-page py-14">
        <h2 className="text-center text-xl font-semibold sm:text-2xl">Frequently asked questions</h2>
        <div className="mx-auto mt-8 max-w-2xl">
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
    </div>
  );
}
