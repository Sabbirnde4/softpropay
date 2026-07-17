import { Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";

export function Footer() {
  return (
    <footer className="mt-16 border-t">
      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div>
          <div className="text-base font-semibold">{siteConfig.businessName}</div>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            {siteConfig.description}
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold">Shop</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/products" className="hover:text-foreground">All Products</Link></li>
            <li><Link to="/how-to-order" className="hover:text-foreground">How to Order</Link></li>
            <li><Link to="/support" className="hover:text-foreground">Support</Link></li>
            <li><Link to="/legal" className="hover:text-foreground">Legal & Policies</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold">Contact</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <a href={`mailto:${siteConfig.supportEmail}`} className="inline-flex items-center gap-2 hover:text-foreground">
                <Mail className="h-3.5 w-3.5" /> {siteConfig.supportEmail}
              </a>
            </li>
            <li>
              <a href={`https://wa.me/${siteConfig.whatsappNumber}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-foreground">
                <WhatsAppIcon className="h-3.5 w-3.5" /> {siteConfig.whatsappDisplayNumber}
              </a>
            </li>
            <li>
              <a href={`https://t.me/${siteConfig.telegramUsername}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-foreground">
                <TelegramIcon className="h-3.5 w-3.5" /> {siteConfig.telegramDisplayName}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t">
        <div className="container-page py-5 text-xs text-muted-foreground">
          © {new Date().getFullYear()} {siteConfig.businessName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
