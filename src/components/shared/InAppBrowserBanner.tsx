import { useEffect, useState } from "react";
import { ExternalLink, X, Copy } from "lucide-react";
import { toast } from "sonner";
import { detectInAppBrowser } from "@/lib/utm";

const DISMISS_KEY = "dgs-inapp-dismissed";

/**
 * Instagram / Facebook / TikTok bundle their own WebView which breaks:
 *   - opening bKash/Nagad app links
 *   - copying long text (like a WhatsApp order message)
 *   - "Save password" / autofill
 * We nudge users to open the site in their real browser.
 */
export function InAppBrowserBanner() {
  const [browser, setBrowser] = useState<ReturnType<typeof detectInAppBrowser>>(null);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    const b = detectInAppBrowser();
    setBrowser(b);
    try {
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1");
    } catch { /* ignore */ }
  }, []);

  if (!browser || dismissed) return null;

  const label =
    browser === "instagram" ? "Instagram" :
    browser === "facebook" ? "Facebook" :
    browser === "tiktok" ? "TikTok" : "In-app";

  const dismiss = () => {
    try { sessionStorage.setItem(DISMISS_KEY, "1"); } catch { /* ignore */ }
    setDismissed(true);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied — paste it in Chrome or Safari");
    } catch {
      toast.error("Couldn't copy — long-press the URL bar to copy");
    }
  };

  return (
    <div className="border-b border-amber-300/60 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
      <div className="container-page flex items-start gap-3 py-2.5 text-xs sm:items-center sm:text-sm">
        <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
        <div className="min-w-0 flex-1">
          <p className="font-medium leading-snug">
            Open in your browser for a better experience
          </p>
          <p className="mt-0.5 text-[11px] leading-snug opacity-90 sm:text-xs">
            You're inside the {label} app. Payment links and copy/paste work best in Chrome or Safari.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              onClick={copyLink}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-amber-900/10 px-3 py-2 text-xs font-semibold hover:bg-amber-900/20 dark:bg-amber-100/10 dark:hover:bg-amber-100/20"
            >
              <Copy className="h-3.5 w-3.5" /> Copy link
            </button>
            <span className="hidden self-center text-[11px] opacity-75 sm:inline">
              then tap the ⋯ menu → "Open in browser"
            </span>
          </div>
        </div>
        <button
          onClick={dismiss}
          aria-label="Dismiss"
          className="ml-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-amber-900/10 dark:hover:bg-amber-100/10"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
