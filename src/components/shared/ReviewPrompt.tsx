import { useEffect, useState } from "react";
import { Star, X } from "lucide-react";
import { useOrderHistory } from "@/store/orderHistory";
import { WhatsAppIcon } from "@/components/shared/BrandIcons";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/siteConfig";

const REVIEW_DELAY_MS = 24 * 60 * 60 * 1000; // 24h after delivery
const DEV_QUICK = false; // set true to test with 10s delay

export function ReviewPrompt() {
  const orders = useOrderHistory((s) => s.orders);
  const markReviewed = useOrderHistory((s) => s.markReviewed);
  const markPrompted = useOrderHistory((s) => s.markPrompted);
  const [dismissed, setDismissed] = useState(false);

  // pick the earliest delivered, unreviewed order older than delay
  const now = Date.now();
  const delay = DEV_QUICK ? 10_000 : REVIEW_DELAY_MS;
  const candidate = Object.values(orders)
    .filter((o) => o.status === "delivered" && !o.reviewed)
    .find((o) => now - o.updatedAt >= delay);

  useEffect(() => {
    if (candidate && !candidate.reviewPromptedAt) markPrompted(candidate.ref);
  }, [candidate, markPrompted]);

  if (!candidate || dismissed) return null;

  const msg = `Hi! I ordered from DigitalStore BD (Order ${candidate.ref}). I'd like to leave a review 🌟`;
  const waUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(msg)}`;

  const submit = () => {
    markReviewed(candidate.ref);
    setDismissed(true);
  };

  return (
    <div
      className="fixed inset-x-3 z-40 mx-auto max-w-md rounded-2xl border bg-card p-4 shadow-xl sm:inset-x-auto sm:right-6"
      style={{ bottom: "calc(5rem + env(safe-area-inset-bottom))" }}
      role="dialog"
      aria-label="Leave a review"
    >
      <button
        type="button"
        onClick={() => {
          markReviewed(candidate.ref);
          setDismissed(true);
        }}
        className="absolute right-2 top-2 rounded-full p-1 text-muted-foreground hover:bg-accent"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-3 pr-6">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-600">
          <Star className="h-5 w-5 fill-current" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold">Enjoying your purchase?</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Take 30 seconds to leave a review on WhatsApp — you help other buyers &amp; unlock future perks.
          </p>
          <div className="mt-3 flex gap-2">
            <a href={waUrl} target="_blank" rel="noreferrer" onClick={submit} className="flex-1">
              <Button size="sm" variant="whatsapp" className="w-full gap-1.5">
                <WhatsAppIcon className="h-4 w-4" /> Leave a review
              </Button>
            </a>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setDismissed(true)}
            >
              Later
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
