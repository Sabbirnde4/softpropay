import { Link, useRouterState } from "@tanstack/react-router";
import { Home, ShoppingBag, ShoppingCart } from "lucide-react";
import { useCart, cartCount } from "@/store/cart";
import { siteConfig } from "@/config/siteConfig";
import { WhatsAppIcon } from "@/components/shared/BrandIcons";

type Tab = {
  to?: string;
  href?: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  match?: (path: string) => boolean;
  external?: boolean;
  accent?: boolean;
};

export function MobileTabBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const items = useCart((s) => s.items);
  const count = cartCount(items);

  const tabs: Tab[] = [
    { to: "/", label: "Home", icon: Home, match: (p) => p === "/" },
    { to: "/products", label: "Products", icon: ShoppingBag, match: (p) => p.startsWith("/products") },
    { to: "/cart", label: "Cart", icon: ShoppingCart, match: (p) => p.startsWith("/cart") },
    {
      href: `https://wa.me/${siteConfig.whatsappNumber}`,
      label: "WhatsApp",
      icon: WhatsAppIcon,
      external: true,
      accent: true,
    },
  ];

  return (
    <>
      {/* Spacer so page content isn't hidden behind the fixed bar on mobile */}
      <div
        aria-hidden
        className="md:hidden"
        style={{ height: "calc(4rem + env(safe-area-inset-bottom))" }}
      />
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 backdrop-blur-xl md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="grid h-16 grid-cols-4">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = t.match ? t.match(pathname) : false;
            const showBadge = t.label === "Cart" && count > 0;

            const inner = (
              <div className="relative flex h-full w-full flex-col items-center justify-center gap-0.5">
                <span
                  className={`relative grid h-9 w-9 place-items-center rounded-xl transition-colors ${
                    t.accent
                      ? "bg-whatsapp text-whatsapp-foreground"
                      : active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {showBadge && (
                    <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                      {count}
                    </span>
                  )}
                </span>
                <span
                  className={`text-[10px] font-medium leading-none ${
                    active && !t.accent ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {t.label}
                </span>
              </div>
            );

            return (
              <li key={t.label} className="contents">
                {t.external && t.href ? (
                  <a
                    href={t.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={t.label}
                    className="flex min-h-11 items-center justify-center"
                  >
                    {inner}
                  </a>
                ) : (
                  <Link
                    to={t.to!}
                    aria-label={t.label}
                    aria-current={active ? "page" : undefined}
                    className="flex min-h-11 items-center justify-center"
                  >
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
