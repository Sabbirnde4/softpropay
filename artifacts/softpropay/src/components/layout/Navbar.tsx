import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, ShoppingCart, Search, X, ShoppingBag, LifeBuoy, BookOpen } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from "@/components/ui/sheet";
import { useCart, cartCount } from "@/store/cart";
import { siteConfig } from "@/config/siteConfig";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import logoUrl from "@/assets/softpropay-logo-120.webp";

const links = [
  { to: "/products", label: "Browse All", icon: ShoppingBag },
  { to: "/guides", label: "Content", icon: BookOpen },
  { to: "/support", label: "Support", icon: LifeBuoy },
];

export function Navbar() {
  const items = useCart((s) => s.items);
  const count = cartCount(items);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/75 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="container-page flex h-16 items-center gap-3 sm:h-[68px]">
        <Link to="/" className="flex min-w-0 items-center gap-2" aria-label={siteConfig.businessName}>
          <img
            src={logoUrl}
            alt=""
            className="h-10 w-auto sm:h-11"
            width="44"
            height="44"
            fetchPriority="high"
            decoding="async"
          />
          <span className="truncate text-base font-bold tracking-tight sm:text-lg">SoftProPay</span>
        </Link>

        <nav aria-label="Main navigation" className="ml-6 hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active = pathname === l.to || (l.to !== "/" && pathname.startsWith(l.to));
            return (
              <Link
                key={l.to}
                to={l.to}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          <a
            href={`https://wa.me/${siteConfig.whatsappNumber}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-whatsapp transition-colors hover:bg-whatsapp/10"
          >
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp Order
          </a>
          <a
            href={`https://t.me/${siteConfig.telegramUsername}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-telegram transition-colors hover:bg-telegram/10"
          >
            <TelegramIcon className="h-4 w-4" /> Telegram Order
          </a>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link to="/products" aria-label="Search products" className="inline-flex">
            <Button variant="ghost" size="icon" aria-label="Search products">
              <Search className="h-5 w-5" />
            </Button>
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="relative" aria-label="Open menu">
                <Menu className="h-5 w-5" />
                {count > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {count}
                  </span>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85%] max-w-sm p-0">
              <SheetHeader className="border-b p-4">
                <SheetTitle className="flex items-center gap-2 text-left">
                  <img src={logoUrl} alt="" width="36" height="36" className="h-9 w-auto" />
                  <span className="text-base font-bold tracking-tight">{siteConfig.businessName}</span>
                </SheetTitle>
              </SheetHeader>

              <nav aria-label="Menu navigation" className="flex flex-col gap-1 p-2">
                {links.map((l) => {
                  const Icon = l.icon;
                  return (
                    <Link
                      key={l.to}
                      to={l.to}
                      aria-current={pathname === l.to || pathname.startsWith(`${l.to}/`) ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-accent"
                    >
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      {l.label}
                    </Link>
                  );
                })}

                <a
                  href={`https://wa.me/${siteConfig.whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-whatsapp hover:bg-whatsapp/10"
                >
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp Order
                </a>
                <a
                  href={`https://t.me/${siteConfig.telegramUsername}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-telegram hover:bg-telegram/10"
                >
                  <TelegramIcon className="h-4 w-4" /> Telegram Order
                </a>

                <Link
                  to="/cart"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-accent"
                >
                  <span className="relative inline-flex">
                    <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    {count > 0 && (
                      <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                        {count}
                      </span>
                    )}
                  </span>
                  Your Cart
                  {count > 0 && (
                    <span className="ml-auto text-xs text-muted-foreground">{count} item{count > 1 ? "s" : ""}</span>
                  )}
                </Link>

                <div className="my-2 h-px bg-border" />

                <a
                  href={`https://wa.me/${siteConfig.whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-accent"
                >
                  <WhatsAppIcon className="h-4 w-4 text-whatsapp" /> WhatsApp Support
                </a>
                <a
                  href={`https://t.me/${siteConfig.telegramUsername}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-accent"
                >
                  <TelegramIcon className="h-4 w-4 text-telegram" /> Telegram Support
                </a>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export { X };
