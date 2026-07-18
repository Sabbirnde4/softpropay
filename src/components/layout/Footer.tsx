import { Link } from "@tanstack/react-router";
import { Sparkles, Mail, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { PaymentIcons } from "@/components/shared/PaymentIcons";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border/60 bg-gradient-to-b from-muted/30 to-muted/60 pb-[env(safe-area-inset-bottom)]">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-elegant">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold tracking-tight">{siteConfig.businessName}</span>
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{siteConfig.description}</p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold">Shop</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/products" className="inline-block py-1.5 hover:text-foreground">All Products</Link></li>
            <li><Link to="/products" className="inline-block py-1.5 hover:text-foreground">Categories</Link></li>
            <li><Link to="/how-to-order" className="inline-block py-1.5 hover:text-foreground">How to Order</Link></li>
            <li><Link to="/payment-guide" className="inline-block py-1.5 hover:text-foreground">Payment Guide</Link></li>
            <li><Link to="/track-order" className="inline-block py-1.5 hover:text-foreground">Track Order</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold">Support</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/support" className="inline-block py-1.5 hover:text-foreground">Support</Link></li>
            <li><Link to="/faq" className="inline-block py-1.5 hover:text-foreground">FAQ</Link></li>
            <li><Link to="/contact" className="inline-block py-1.5 hover:text-foreground">Contact</Link></li>
            <li><Link to="/about" className="inline-block py-1.5 hover:text-foreground">About</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold">Legal</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/legal/terms" className="inline-block py-1.5 hover:text-foreground">Terms & Conditions</Link></li>
            <li><Link to="/legal/privacy" className="inline-block py-1.5 hover:text-foreground">Privacy Policy</Link></li>
            <li><Link to="/legal/refund" className="inline-block py-1.5 hover:text-foreground">Refund Policy</Link></li>
            <li><Link to="/legal/replacement" className="inline-block py-1.5 hover:text-foreground">Replacement Policy</Link></li>
            <li><Link to="/legal/delivery" className="inline-block py-1.5 hover:text-foreground">Delivery Policy</Link></li>
            <li><Link to="/legal/payment" className="inline-block py-1.5 hover:text-foreground">Payment Policy</Link></li>
            <li><Link to="/legal/acceptable-use" className="inline-block py-1.5 hover:text-foreground">Acceptable Use</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t bg-background/60">
        <div className="container-page flex flex-col items-start justify-between gap-3 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Secure payments accepted
          </div>
          <PaymentIcons />
        </div>
      </div>

      <div className="border-t">
        <div className="container-page flex flex-col items-start justify-between gap-3 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <div>© {new Date().getFullYear()} {siteConfig.businessName}. All rights reserved.</div>
          <div className="flex flex-wrap items-center gap-3">
            <span>{siteConfig.businessHours}</span>
            <span className="hidden sm:inline">·</span>
            <a href={`mailto:${siteConfig.supportEmail}`} className="inline-flex items-center gap-1 hover:text-foreground">
              <Mail className="h-3.5 w-3.5" /> {siteConfig.supportEmail}
            </a>
            <a href={`https://wa.me/${siteConfig.whatsappNumber}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-foreground">
              <WhatsAppIcon className="h-3.5 w-3.5 text-whatsapp" /> {siteConfig.whatsappDisplayNumber}
            </a>
            <a href={`https://t.me/${siteConfig.telegramUsername}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-foreground">
              <TelegramIcon className="h-3.5 w-3.5 text-telegram" /> {siteConfig.telegramDisplayName}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
