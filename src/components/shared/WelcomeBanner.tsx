import { useEffect, useState } from "react";
import { Gift, X } from "lucide-react";
import { useCoupon, WELCOME_COUPON } from "@/store/coupon";
import { toast } from "sonner";

const SEEN_KEY = "dgs-welcome-seen";

export function WelcomeBanner() {
  const { applied, bannerDismissed, used, apply, dismissBanner, remove } = useCoupon();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Auto-apply WELCOME10 the very first time a visitor loads the site.
  useEffect(() => {
    if (!mounted) return;
    if (typeof window === "undefined") return;
    if (used || applied) return;
    const seen = localStorage.getItem(SEEN_KEY);
    if (seen) return;
    localStorage.setItem(SEEN_KEY, "1");
    apply(WELCOME_COUPON);
    toast.success("Welcome gift unlocked 🎁", {
      description: "WELCOME10 auto-applied — 10% off your first order (up to ৳300).",
      duration: 5000,
    });
  }, [mounted, used, applied, apply]);

  if (!mounted) return null;
  if (used) return null;
  if (bannerDismissed && !applied) return null;

  const isApplied = applied?.code === WELCOME_COUPON.code;

  return (
    <div className="relative bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 text-white">
      <div className="container-page flex items-center justify-between gap-3 py-2 text-xs sm:text-sm">
        <div className="flex min-w-0 items-center gap-2">
          <Gift className="h-4 w-4 shrink-0" />
          {isApplied ? (
            <p className="truncate font-medium">
              <span className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[11px]">WELCOME10</span>{" "}
              auto-applied — 10% off your first order (up to ৳300).
            </p>
          ) : (
            <p className="truncate font-medium">
              New here? Get <span className="font-bold">10% off</span> your first order with code{" "}
              <span className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[11px]">WELCOME10</span>
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {!isApplied && (
            <button
              onClick={() => {
                apply(WELCOME_COUPON);
                toast.success("WELCOME10 applied — 10% off your first order");
              }}
              className="inline-flex min-h-11 items-center rounded-md bg-white/95 px-3 py-2 text-xs font-semibold text-emerald-700 shadow-sm hover:bg-white"
            >
              Apply
            </button>
          )}
          <button
            onClick={() => {
              if (isApplied) {
                remove();
                toast.message("WELCOME10 removed");
              }
              dismissBanner();
            }}
            aria-label="Dismiss"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-white/90 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

