import { Link } from "@tanstack/react-router";
import { ShieldCheck, Mail, Clock, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { PaymentIcons } from "@/components/shared/PaymentIcons";
import logoUrl from "@/assets/softpropay-logo-120.webp";

const focusRing =
  "rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const shopLinks = [
  { to: "/products", label: "All Products" },
  { to: "/products", label: "Categories" },
  { to: "/how-to-order", label: "How to Order" },
  { to: "/payment-guide", label: "Payment Guide" },
  { to: "/subscription-pricing-bd", label: "Subscription Pricing (BD)" },
  { to: "/guides", label: "Content & Guides" },
  { to: "/track-order", label: "Track Order" },
] as const;

const supportLinks = [
  { to: "/support", label: "Support" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
  { to: "/about", label: "About" },
] as const;

function NavColumn({ title, links }: { title: string; links: ReadonlyArray<{ to: string; label: string }> }) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/70">
        <span aria-hidden className="h-px w-4 bg-primary" />
        {title}
      </h2>
      <ul className="space-y-0.5 text-sm">
        {links.map((l) => (
          <li key={l.label}>
            <Link
              to={l.to}
              className={`group inline-flex items-center gap-2 py-1.5 text-muted-foreground transition-colors duration-200 hover:text-primary ${focusRing}`}
            >
              <span
                aria-hidden
                className="h-1 w-1 rounded-full bg-primary opacity-0 transition-all duration-200 -translate-x-1 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100"
              />
              <span className="-ml-3 transition-transform duration-200 group-hover:translate-x-3 group-focus-visible:translate-x-3">
                {l.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-border/70 bg-gradient-to-b from-accent/40 via-muted/40 to-muted/70 pb-[env(safe-area-inset-bottom)]">
      <div aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-gradient-primary opacity-80" />

      <div className="container-page grid gap-10 py-12 md:grid-cols-12 md:gap-8 md:py-14">
        {/* Brand */}
        <div className="md:col-span-5 lg:col-span-4">
          <Link to="/" className={`inline-flex items-center gap-3 ${focusRing}`} aria-label={siteConfig.businessName}>
            <img src={logoUrl} width="48" height="48" alt="" className="h-11 w-auto" loading="lazy" decoding="async" />
            <span className="font-[family-name:var(--font-heading)] text-xl font-bold tracking-tight">
              Soft<span className="text-gradient-primary">Pro</span>Pay
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">{siteConfig.description}</p>

          <div className="mt-5 flex flex-wrap gap-2">
            <a
              href={`https://wa.me/${siteConfig.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp ${siteConfig.whatsappDisplayNumber}`}
              className={`inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-soft transition-colors duration-200 hover:border-whatsapp hover:bg-whatsapp hover:text-whatsapp-foreground ${focusRing}`}
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </a>
            <a
              href={`https://t.me/${siteConfig.telegramUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Telegram ${siteConfig.telegramDisplayName}`}
              className={`inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-soft transition-colors duration-200 hover:border-telegram hover:bg-telegram hover:text-telegram-foreground ${focusRing}`}
            >
              <TelegramIcon className="h-4 w-4" />
              Telegram
            </a>
          </div>

          <ul className="mt-5 space-y-2 text-xs text-muted-foreground">
            <li>
              <a
                href={`mailto:${siteConfig.supportEmail}`}
                className={`inline-flex items-center gap-2 transition-colors hover:text-primary ${focusRing}`}
              >
                <Mail className="h-3.5 w-3.5 text-primary" aria-hidden />
                {siteConfig.supportEmail}
              </a>
            </li>
            <li className="inline-flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-primary" aria-hidden />
              {siteConfig.businessHours}
            </li>
          </ul>
        </div>

        {/* Nav columns */}
        <div className="grid grid-cols-2 gap-8 md:col-span-7 lg:col-span-5">
          <NavColumn title="Shop" links={shopLinks} />
          <NavColumn title="Support" links={supportLinks} />
        </div>

        {/* Payments */}
        <div className="md:col-span-12 lg:col-span-3">
          <div className="rounded-2xl border border-border/80 bg-card/80 p-5 shadow-card">
            <h2 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/70">
              <span aria-hidden className="h-px w-4 bg-primary" />
              We accept
            </h2>
            <PaymentIcons />
            <div className="mt-4 flex items-center gap-1.5 border-t border-border/70 pt-3 text-xs font-medium text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-success" aria-hidden />
              Secure payments accepted
            </div>
            <Link
              to="/payment-guide"
              className={`group mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary ${focusRing}`}
            >
              How payment works
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-border/70 bg-background/50">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div>
            © {year} {siteConfig.businessName}. All rights reserved.
          </div>
          <div className="text-muted-foreground/80">Prices in {siteConfig.defaultCurrency} ({siteConfig.currencySymbol})</div>
        </div>
      </div>
    </footer>
  );
}
