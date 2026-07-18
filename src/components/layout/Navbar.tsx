import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, ShoppingCart, Search, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from "@/components/ui/sheet";
import { useCart, cartCount } from "@/store/cart";
import { siteConfig } from "@/config/siteConfig";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";

const links = [
  { to: "/products", label: "Products" },
  { to: "/support", label: "Support" },
];

export function Navbar() {
  const items = useCart((s) => s.items);
  const count = cartCount(items);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/75 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="container-page flex h-16 items-center gap-3 sm:h-[68px]">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[85%] max-w-sm p-0">
            <SheetHeader className="border-b p-4">
              <SheetTitle className="flex items-center gap-2 text-left">
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-primary text-primary-foreground shadow-elegant">
                  <Sparkles className="h-4 w-4" />
                </div>
                {siteConfig.businessName}
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col p-2">
              {links.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-accent"
                >
                  {l.label}
                </Link>
              ))}
              <div className="my-2 h-px bg-border" />
              <a
                href={`https://wa.me/${siteConfig.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-medium hover:bg-accent"
              >
                <WhatsAppIcon className="h-4 w-4 text-whatsapp" /> WhatsApp Support
              </a>
              <a
                href={`https://t.me/${siteConfig.telegramUsername}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-medium hover:bg-accent"
              >
                <TelegramIcon className="h-4 w-4 text-telegram" /> Telegram Support
              </a>
            </nav>
          </SheetContent>
        </Sheet>

        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <div className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-elegant">
            <Sparkles className="h-4 w-4" />
            <span className="absolute -inset-px rounded-xl ring-1 ring-inset ring-white/20" />
          </div>
          <span className="truncate text-base font-bold tracking-tight sm:text-lg">{siteConfig.businessName}</span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active = pathname === l.to || (l.to !== "/" && pathname.startsWith(l.to));
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <Link to="/products" aria-label="Search products">
            <Button variant="ghost" size="icon">
              <Search className="h-5 w-5" />
            </Button>
          </Link>
          <a
            className="hidden sm:inline-flex"
            href={`https://wa.me/${siteConfig.whatsappNumber}`}
            target="_blank"
            rel="noreferrer"
          >
            <Button variant="whatsapp" size="sm" className="gap-1.5">
              <WhatsAppIcon className="h-4 w-4" /> <span className="hidden lg:inline">WhatsApp</span>
            </Button>
          </a>
          <a
            className="hidden sm:inline-flex"
            href={`https://t.me/${siteConfig.telegramUsername}`}
            target="_blank"
            rel="noreferrer"
          >
            <Button variant="telegram" size="sm" className="gap-1.5">
              <TelegramIcon className="h-4 w-4" /> <span className="hidden lg:inline">Telegram</span>
            </Button>
          </a>
          <Link to="/cart" aria-label="Cart">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {count}
                </span>
              )}
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

export { X };
