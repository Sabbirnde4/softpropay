import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { WhatsAppIcon } from "@/components/shared/BrandIcons";

export function FloatingWhatsApp() {
  const [ready, setReady] = useState(false);
  const [showBubble, setShowBubble] = useState(false);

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

  useEffect(() => {
    if (!ready) return;
    if (sessionStorage.getItem("wa-bubble-dismissed") === "1") return;
    const t = window.setTimeout(() => setShowBubble(true), 800);
    return () => window.clearTimeout(t);
  }, [ready]);

  if (!ready) return null;

  const dismiss = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowBubble(false);
    sessionStorage.setItem("wa-bubble-dismissed", "1");
  };

  return (
    <div
      style={{ bottom: "calc(1rem + env(safe-area-inset-bottom))" }}
      className="fixed right-4 z-30 flex items-end gap-2 sm:right-6"
    >
      {showBubble && (
        <div className="relative mb-1 max-w-[220px] animate-fade-in rounded-2xl rounded-br-sm bg-white px-3.5 py-2.5 pr-8 text-sm font-medium text-slate-800 shadow-lg ring-1 ring-slate-200">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-whatsapp">
            DigitalProduct BD
          </div>
          <div className="leading-snug">How can I help you? 👋</div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss"
            className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-3 w-3" />
          </button>
          <span className="absolute -bottom-1 right-3 h-3 w-3 rotate-45 bg-white ring-1 ring-slate-200 [clip-path:polygon(100%_0,100%_100%,0_100%)]" />
        </div>
      )}

      <a
        href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent("Hi! I need help with a product.")}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="relative grid h-14 w-14 place-items-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lg wa-attract"
      >
        <span aria-hidden className="absolute inset-0 rounded-full bg-whatsapp opacity-60 animate-ping" />
        <span aria-hidden className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-red-500 ring-2 ring-white animate-pulse" />
        <WhatsAppIcon className="relative h-6 w-6" />
      </a>
    </div>
  );
}
