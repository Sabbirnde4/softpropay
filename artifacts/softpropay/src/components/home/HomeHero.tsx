import { Link } from "@tanstack/react-router";
import {
  ArrowRight, ArrowUpRight, Sparkles, KeyRound, GraduationCap, Palette, Code2, Cloud, Package,
  Bot, BookOpen, Monitor, Clapperboard, MessageCircle, Wallet, PackageCheck, type LucideIcon,
} from "lucide-react";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { CategoryBrandLogos, hasCategoryBrands } from "@/components/shared/CategoryBrandLogos";
import { siteConfig } from "@/config/siteConfig";
import type { Product, ProductCategory } from "@/types";

// Explicit icon map — avoids importing all of lucide into the homepage bundle.
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Sparkles, KeyRound, GraduationCap, Palette, Code2, Cloud,
  "🤖": Bot, "📚": BookOpen, "💻": Monitor, "🎬": Clapperboard,
};

const focus =
  "outline-none focus-visible:ring-2 focus-visible:ring-hero-fg/80 focus-visible:ring-offset-2 focus-visible:ring-offset-hero-bg";

const steps = [
  { icon: MessageCircle, label: "Message us", text: "Pick a product, chat on WhatsApp or Telegram" },
  { icon: Wallet, label: "Send Money", text: "Pay via bKash, Nagad or Rocket" },
  { icon: PackageCheck, label: "Get access", text: "Delivered after payment is verified" },
];

export function HomeHero({ categories, products, categoriesLoading = false }: { categories: ProductCategory[]; products: Product[]; categoriesLoading?: boolean }) {
  const countFor = (slug: string) => products.filter((p) => p.categorySlug === slug).length;

  return (
    <section className="relative isolate overflow-hidden bg-gradient-hero text-hero-fg" aria-labelledby="home-hero-title">
      {/* Atmosphere: fine grid + soft brand light */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_70%_60%_at_30%_20%,black,transparent)]"
      />
      <div aria-hidden className="pointer-events-none absolute -right-32 top-10 -z-10 h-80 w-80 rounded-full bg-primary-glow/25 blur-3xl" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-hero-border-hover to-transparent" />

      <div className="container-page grid gap-8 py-8 sm:py-12 lg:grid-cols-12 lg:gap-10 lg:py-16">
        {/* Left: message + actions */}
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2 rounded-full border border-hero-border bg-hero-card px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-hero-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-whatsapp" aria-hidden />
            Digital subscriptions · Bangladesh
          </p>

          <h1
            id="home-hero-title"
            className="mt-4 text-[1.9rem] font-bold leading-[1.08] tracking-[-0.03em] sm:text-5xl lg:text-[3.6rem]"
          >
            Affordable subscription services{" "}
            <span className="bg-gradient-to-r from-hero-fg via-[oklch(0.82_0.1_280)] to-[oklch(0.72_0.17_285)] bg-clip-text text-transparent">
              you can trust.
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-hero-muted sm:text-lg">{siteConfig.description}</p>

          {/* Primary actions */}
          <div className="mt-6 grid gap-2.5 sm:flex sm:flex-wrap sm:items-center">
            <Link
              to="/products"
              className={`group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-hero-primary px-6 text-sm font-semibold text-hero-primary-foreground shadow-glow transition-colors hover:bg-hero-primary/90 ${focus}`}
            >
              Browse all products
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <div className="grid grid-cols-2 gap-2.5 sm:flex">
              <a
                href={`https://wa.me/${siteConfig.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-whatsapp/50 bg-whatsapp/10 px-4 text-sm font-semibold text-hero-fg transition-colors hover:bg-whatsapp hover:text-whatsapp-foreground sm:px-5 ${focus}`}
              >
                <WhatsAppIcon className="h-5 w-5" />
                <span><span className="hidden sm:inline">Order via </span>WhatsApp</span>
              </a>
              <a
                href={`https://t.me/${siteConfig.telegramUsername}`}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-telegram/50 bg-telegram/10 px-4 text-sm font-semibold text-hero-fg transition-colors hover:bg-telegram hover:text-telegram-foreground sm:px-5 ${focus}`}
              >
                <TelegramIcon className="h-5 w-5" />
                <span><span className="hidden sm:inline">Order via </span>Telegram</span>
              </a>
            </div>
          </div>

          {/* Community + hours */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-hero-muted">
            <span className="font-medium text-hero-fg/80">Support groups:</span>
            <a
              href={siteConfig.whatsappGroupUrl}
              target="_blank"
              rel="noreferrer"
              className={`group inline-flex items-center gap-1.5 rounded transition-colors hover:text-hero-fg ${focus}`}
            >
              <WhatsAppIcon className="h-4 w-4 text-whatsapp" />
              WhatsApp group
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </a>
            <a
              href={siteConfig.telegramGroupUrl}
              target="_blank"
              rel="noreferrer"
              className={`group inline-flex items-center gap-1.5 rounded transition-colors hover:text-hero-fg ${focus}`}
            >
              <TelegramIcon className="h-4 w-4 text-telegram" />
              Telegram group
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </a>
          </div>

          {/* How it works */}
          <ol className="mt-6 grid grid-cols-3 overflow-hidden rounded-xl border border-hero-border bg-hero-card">
            {steps.map((s, i) => (
              <li key={s.label} className={`flex flex-col gap-1 p-3 sm:p-4 ${i > 0 ? "border-l border-hero-border" : ""}`}>
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-hero-muted">0{i + 1}</span>
                  <s.icon className="h-4 w-4 text-[oklch(0.78_0.14_280)]" aria-hidden />
                </span>
                <span className="text-[13px] font-semibold leading-tight sm:text-sm">{s.label}</span>
                <span className="hidden text-xs leading-snug text-hero-muted sm:block">{s.text}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Right: category directory */}
        <div className="lg:col-span-5">
          <nav
            aria-labelledby="hero-categories"
            className="rounded-2xl border border-hero-border bg-hero-card p-3 backdrop-blur-sm sm:p-4"
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 id="hero-categories" className="text-[11px] font-semibold uppercase tracking-[0.18em] text-hero-muted">
                Shop by category
              </h2>
              <Link to="/products" className={`rounded text-xs font-semibold text-hero-fg/80 transition-colors hover:text-hero-fg ${focus}`}>
                View all
              </Link>
            </div>

            {categoriesLoading && categories.length === 0 ? (
              <ul className="grid grid-cols-2 gap-2 lg:grid-cols-1" aria-hidden>
                {Array.from({ length: 4 }).map((_, i) => (
                  <li key={i} className="h-[60px] animate-pulse rounded-xl bg-hero-card-hover" />
                ))}
              </ul>
            ) : categories.length === 0 ? (
              <p className="px-1 py-4 text-sm text-hero-muted">Browse all products to explore the catalog.</p>
            ) : (
              <ul className="grid grid-cols-2 gap-2 lg:grid-cols-1">
                {categories.map((c) => {
                  const Icon = CATEGORY_ICONS[c.icon] ?? Package;
                  const count = countFor(c.slug);
                  return (
                    <li key={c.id}>
                      <Link
                        to="/products"
                        search={{ category: c.slug }}
                        className={`group flex h-full flex-col items-start gap-2 rounded-xl border border-transparent bg-hero-card p-2.5 transition-colors duration-200 hover:border-hero-border-hover hover:bg-hero-card-hover sm:p-3 lg:flex-row lg:items-center lg:gap-3 ${focus}`}
                      >
                        <span className="shrink-0">
                          {hasCategoryBrands(c.slug) ? (
                            <CategoryBrandLogos slug={c.slug} products={products} />
                          ) : (
                            <span className="grid h-9 w-9 place-items-center rounded-full bg-hero-fg/10 text-hero-fg transition-colors group-hover:bg-hero-primary group-hover:text-hero-primary-foreground">
                              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                            </span>
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block break-words text-[13px] font-semibold sm:text-sm">{c.name}</span>
                          {count > 0 && (
                            <span className="block text-[11px] text-hero-muted sm:text-xs">
                              {count} {count === 1 ? "product" : "products"}
                            </span>
                          )}
                        </span>
                        <ArrowRight
                          className="hidden h-4 w-4 shrink-0 text-hero-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-hero-fg lg:block"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </nav>
        </div>
      </div>
    </section>
  );
}
