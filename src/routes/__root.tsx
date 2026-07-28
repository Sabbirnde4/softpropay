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
import { useEffect, type ReactNode } from "react";


import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { WelcomeBanner } from "@/components/shared/WelcomeBanner";
import { InAppBrowserBanner } from "@/components/shared/InAppBrowserBanner";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/shared/FloatingWhatsApp";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { ReviewPrompt } from "@/components/shared/ReviewPrompt";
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

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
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
      { title: "DigitalProduct BD — Buy ChatGPT, Claude, Windows & Coursera in BD" },
      {
        name: "description",
        content:
          "Bangladesh's trusted store for ChatGPT Plus, Claude Pro, Windows 11 keys, Coursera Plus and more. Instant delivery. Pay with bKash, Nagad, Rocket.",
      },
      { name: "author", content: "DigitalProduct BD" },
      { property: "og:site_name", content: "DigitalProduct BD" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_US" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: "https://fonts.gstatic.com/s/spacegrotesk/v16/V8mDoQDjQSkFtoMM3T6r8E7mF71Q-gOoraIAEj7oUUxjLA.woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap",
      },
      { rel: "icon", type: "image/png", href: "/__l5e/assets-v1/f81526a3-eafb-4cbf-a900-0467188efebd/digitalstore-bd-logo.png" },
      { rel: "apple-touch-icon", href: "/__l5e/assets-v1/f81526a3-eafb-4cbf-a900-0467188efebd/digitalstore-bd-logo.png" },
      { rel: "preload", as: "image", href: "/__l5e/assets-v1/f81526a3-eafb-4cbf-a900-0467188efebd/digitalstore-bd-logo.png", fetchPriority: "high" } as any,
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "DigitalProduct BD",
          alternateName: "DigitalStore BD",
          url: "https://dpbd.lovable.app",
          logo: "https://dpbd.lovable.app/__l5e/assets-v1/f81526a3-eafb-4cbf-a900-0467188efebd/digitalstore-bd-logo.png",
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
          name: "DigitalProduct BD",
          url: "https://dpbd.lovable.app",
          potentialAction: {
            "@type": "SearchAction",
            target: "https://dpbd.lovable.app/products?q={search_term_string}",
            "query-input": "required name=search_term_string",
          },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: "DigitalProduct BD",
          alternateName: "DigitalStore BD",
          url: "https://dpbd.lovable.app",
          logo: "https://dpbd.lovable.app/__l5e/assets-v1/f81526a3-eafb-4cbf-a900-0467188efebd/digitalstore-bd-logo.png",
          image: "https://dpbd.lovable.app/__l5e/assets-v1/f81526a3-eafb-4cbf-a900-0467188efebd/digitalstore-bd-logo.png",
          telephone: "+8801734222467",
          email: "support@digitalstore.example",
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
  useEffect(() => {
    loadAnalytics();
    // Initial pageview after load
    const fire = () => trackPageView(window.location.pathname + window.location.search);
    // Small delay to ensure scripts registered
    const t = setTimeout(fire, 50);
    const unsub = router.subscribe("onResolved", () => {
      trackPageView(window.location.pathname + window.location.search);
    });
    return () => {
      clearTimeout(t);
      unsub();
    };
  }, [router]);

  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdmin = pathname.startsWith("/admin");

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
        {!isAdmin && <FloatingWhatsApp />}
        {!isAdmin && <ReviewPrompt />}
        {!isAdmin && <MobileTabBar />}
        <Toaster position="top-center" richColors />
      </div>
    </QueryClientProvider>
  );
}

