import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";


import appCss from "../styles.css?url";
import logoUrl from "@/assets/softpropay-logo-120.webp";
import faviconUrl from "@/assets/softpropay-logo-64.png";

/** Google Fonts stylesheet, loaded async so it never blocks first render. */
const FONT_CSS =
  "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=DM+Sans:wght@400;600;700&display=swap";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { WelcomeBanner } from "@/components/shared/WelcomeBanner";
import { InAppBrowserBanner } from "@/components/shared/InAppBrowserBanner";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
// Fixed-position overlays: not part of first paint, so they are code-split and
// mounted after the browser goes idle to keep the main thread free for LCP.
const FloatingWhatsApp = lazy(() =>
  import("@/components/shared/FloatingWhatsApp").then((m) => ({ default: m.FloatingWhatsApp })),
);
const MobileTabBar = lazy(() =>
  import("@/components/layout/MobileTabBar").then((m) => ({ default: m.MobileTabBar })),
);
const ReviewPrompt = lazy(() =>
  import("@/components/shared/ReviewPrompt").then((m) => ({ default: m.ReviewPrompt })),
);

import { useReferral } from "@/store/referral";
import { Toaster } from "@/components/ui/sonner";
import { loadAnalytics, trackPageView } from "@/lib/analytics";
import { captureAttribution } from "@/lib/utm";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#0F172A" },
      { title: "SoftProPay — Buy ChatGPT, Claude, Windows & Coursera in BD" },
      {
        name: "description",
        content:
          "Bangladesh's trusted store for ChatGPT Plus, Claude Pro, Windows 11 keys, Coursera Plus and more. Instant delivery. Pay with bKash, Nagad, Rocket.",
      },
      { name: "author", content: "SoftProPay" },
      { property: "og:site_name", content: "SoftProPay" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_US" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      // Warm up the connection to the backend API origin (products, images, auth)
      // so the first data/image requests skip the TLS handshake.
      { rel: "preconnect", href: import.meta.env.VITE_SUPABASE_URL as string, crossOrigin: "anonymous" },
      { rel: "dns-prefetch", href: import.meta.env.VITE_SUPABASE_URL as string },
      // Fonts are fetched but not render-blocking: preload as a stylesheet, then
      // the inline script below promotes it to an applied stylesheet on load.
      {
        rel: "preload",
        as: "style",
        href: FONT_CSS,
      } as any,
      { rel: "icon", type: "image/png", href: faviconUrl },
      { rel: "apple-touch-icon", href: faviconUrl },
      { rel: "preload", as: "image", href: logoUrl, fetchPriority: "high" } as any,
    ],
    scripts: [
      {
        children: `(function(){var l=document.createElement('link');l.rel='stylesheet';l.href=${JSON.stringify(
          FONT_CSS,
        )};l.media='print';l.onload=function(){l.media='all'};document.head.appendChild(l)})();`,
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "SoftProPay",
          url: "https://softpropay.lovable.app",
          logo: "https://softpropay.lovable.app/__l5e/assets-v1/4450f8c2-e7a9-4b4f-945c-cf0d8099b5d4/softpropay-logo.png",
          areaServed: "BD",
          contactPoint: [{
            "@type": "ContactPoint",
            contactType: "customer support",
            telephone: "+8801734222467",
            availableLanguage: ["en", "bn"],
            areaServed: "BD",
          }],
          sameAs: ["https://facebook.com/", "https://instagram.com/", "https://t.me/Sabbirnde"],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "SoftProPay",
          url: "https://softpropay.lovable.app",
          potentialAction: {
            "@type": "SearchAction",
            target: "https://softpropay.lovable.app/products?q={search_term_string}",
            "query-input": "required name=search_term_string",
          },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: "SoftProPay",
          url: "https://softpropay.lovable.app",
          logo: "https://softpropay.lovable.app/__l5e/assets-v1/4450f8c2-e7a9-4b4f-945c-cf0d8099b5d4/softpropay-logo.png",
          image: "https://softpropay.lovable.app/__l5e/assets-v1/4450f8c2-e7a9-4b4f-945c-cf0d8099b5d4/softpropay-logo.png",
          telephone: "+8801734222467",
          email: "support@softpropay.com",
          areaServed: { "@type": "Country", name: "Bangladesh" },
          address: {
            "@type": "PostalAddress",
            addressCountry: "BD",
            addressLocality: "Bangladesh",
          },
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer support",
            telephone: "+8801734222467",
            availableLanguage: ["en", "bn"],
            areaServed: "BD",
          },
          sameAs: ["https://facebook.com/", "https://instagram.com/", "https://t.me/Sabbirnde"],
          openingHours: "Mo-Su 10:00-23:00",
          priceRange: "৳",
          paymentAccepted: "bKash, Nagad, Rocket",
          currenciesAccepted: "BDT",
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const setReferredBy = useReferral((s) => s.setReferredBy);
  const router = useRouter();

  // Capture ?ref=CODE from any incoming URL so referrals can be credited at checkout.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("ref");
    if (code && /^[A-Z0-9]{4,12}$/i.test(code)) setReferredBy(code);
    // Capture UTM / referrer / in-app source once per visitor for attribution
    captureAttribution();
  }, [setReferredBy]);

  // Load GA4 + Meta Pixel (once) and fire page_view on every route change.
  // Analytics is deferred to browser idle time so the heavy third-party scripts
  // don't compete with first paint / hydration on the main thread (TBT/LCP).
  useEffect(() => {
    const schedule =
      (window as any).requestIdleCallback ??
      ((cb: () => void) => window.setTimeout(cb, 2000));
    const cancel =
      (window as any).cancelIdleCallback ??
      ((id: number) => window.clearTimeout(id));
    const idleId = schedule(() => {
      loadAnalytics();
      trackPageView(window.location.pathname + window.location.search);
    });
    const unsub = router.subscribe("onResolved", () => {
      trackPageView(window.location.pathname + window.location.search);
    });
    return () => {
      cancel(idleId);
      unsub();
    };
  }, [router]);

  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdmin = pathname.startsWith("/admin");

  // Mount the fixed overlays only once the browser is idle after hydration.
  const [showOverlays, setShowOverlays] = useState(false);
  useEffect(() => {
    const schedule =
      (window as any).requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const cancel =
      (window as any).cancelIdleCallback ?? ((id: number) => window.clearTimeout(id));
    const id = schedule(() => setShowOverlays(true));
    return () => cancel(id);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col">
        {/* AnnouncementBar hidden per request */}
        {!isAdmin && <InAppBrowserBanner />}
        {!isAdmin && <WelcomeBanner />}
        {!isAdmin && <Navbar />}
        <main className="flex-1">
          <Outlet />
        </main>
        {!isAdmin && <Footer />}
        {!isAdmin && showOverlays && (
          <Suspense fallback={null}>
            <FloatingWhatsApp />
            <ReviewPrompt />
            <MobileTabBar />
          </Suspense>
        )}
        <Toaster position="top-center" richColors />
      </div>
    </QueryClientProvider>
  );
}


