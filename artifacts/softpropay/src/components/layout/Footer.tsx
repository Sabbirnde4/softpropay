import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { PaymentIcons } from "@/components/shared/PaymentIcons";
import logoUrl from "@/assets/softpropay-logo-120.webp";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border/60 bg-gradient-to-b from-muted/30 to-muted/60 pb-[env(safe-area-inset-bottom)]">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div>
          <Link to="/" className="inline-flex items-center gap-2" aria-label={siteConfig.businessName}>
            <img src={logoUrl} width="48" height="48" alt="" className="h-12 w-auto" loading="lazy" decoding="async" />
            <span className="text-lg font-bold tracking-tight">SoftProPay</span>
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{siteConfig.description}</p>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold">Shop</h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/products" className="inline-block py-1.5 hover:text-foreground">All Products</Link></li>
            <li><Link to="/products" className="inline-block py-1.5 hover:text-foreground">Categories</Link></li>
            <li><Link to="/how-to-order" className="inline-block py-1.5 hover:text-foreground">How to Order</Link></li>
            <li><Link to="/payment-guide" className="inline-block py-1.5 hover:text-foreground">Payment Guide</Link></li>
            <li><Link to="/subscription-pricing-bd" className="inline-block py-1.5 hover:text-foreground">Subscription Pricing (BD)</Link></li>
            <li><Link to="/guides" className="inline-block py-1.5 hover:text-foreground">Guides & Answers</Link></li>
            <li><Link to="/track-order" className="inline-block py-1.5 hover:text-foreground">Track Order</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold">Support</h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/support" className="inline-block py-1.5 hover:text-foreground">Support</Link></li>
            <li><Link to="/faq" className="inline-block py-1.5 hover:text-foreground">FAQ</Link></li>
            <li><Link to="/contact" className="inline-block py-1.5 hover:text-foreground">Contact</Link></li>
            <li><Link to="/about" className="inline-block py-1.5 hover:text-foreground">About</Link></li>
          </ul>
        </div>

        <div className="hidden md:block">
          <h2 className="mb-3 text-sm font-semibold">We accept</h2>
          <div className="mb-3 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Secure payments accepted
          </div>
          <PaymentIcons />
        </div>

      </div>

      <div className="border-t bg-background/60 md:hidden">
        <div className="container-page flex flex-col items-start justify-between gap-3 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Secure payments accepted
          </div>
          <PaymentIcons />
        </div>
      </div>

      <div className="border-t">
        <div className="container-page py-5 text-xs text-muted-foreground">
          <div>© {new Date().getFullYear()} {siteConfig.businessName}. All rights reserved.</div>
        </div>
      </div>

    </footer>
  );
}
