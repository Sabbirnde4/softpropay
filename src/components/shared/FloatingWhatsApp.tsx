import { useEffect, useState } from "react";
import { siteConfig } from "@/config/siteConfig";
import { WhatsAppIcon } from "@/components/shared/BrandIcons";

export function FloatingWhatsApp() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(() => setReady(true), { timeout: 2000 });
      return () => {
        const cancel = (window as unknown as { cancelIdleCallback?: (id: number) => void })
          .cancelIdleCallback;
        if (typeof cancel === "function") cancel(id);
      };
    }
    const t = window.setTimeout(() => setReady(true), 1200);
    return () => window.clearTimeout(t);
  }, []);

  if (!ready) return null;

  return (
    <a
      href={`https://wa.me/${siteConfig.whatsappNumber}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      style={{ bottom: "calc(1rem + env(safe-area-inset-bottom))" }}
      className="fixed right-4 z-30 grid h-14 w-14 place-items-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lg sm:right-6"
    >
      <WhatsAppIcon className="h-6 w-6" />
    </a>
  );
}
