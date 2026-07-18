import { useEffect, useState } from "react";
import { Gift, Copy, Check, Share2 } from "lucide-react";
import { useReferral, REFERRAL_REWARD } from "@/store/referral";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/shared/BrandIcons";
import { formatCurrency } from "@/lib/formatCurrency";
import { toast } from "sonner";

export function ReferralCard() {
  const ensureCode = useReferral((s) => s.ensureCode);
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCode(ensureCode());
  }, [ensureCode]);

  if (!code) return null;

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const shareUrl = `${origin}/?ref=${code}`;
  const shareMsg = `I just bought from DigitalStore BD 🎁 Use my code ${code} and we both get ${formatCurrency(REFERRAL_REWARD)} off your first order. Shop here: ${shareUrl}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(shareMsg)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("Referral code copied");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Could not copy");
    }
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "DigitalStore BD", text: shareMsg, url: shareUrl });
      } catch {
        /* dismissed */
      }
    } else {
      copy();
    }
  };

  return (
    <div className="rounded-2xl border bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-5 text-left">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
          <Gift className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h3 className="text-base font-semibold">Share & earn {formatCurrency(REFERRAL_REWARD)}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Share your code — your friend gets {formatCurrency(REFERRAL_REWARD)} off, you get {formatCurrency(REFERRAL_REWARD)} credit on your next order.
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-lg border bg-background p-2">
        <span className="font-mono text-base font-bold tracking-widest text-primary sm:text-lg">{code}</span>
        <Button type="button" size="sm" variant="ghost" onClick={copy} className="ml-auto h-8 gap-1.5 px-2">
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <a href={waUrl} target="_blank" rel="noreferrer">
          <Button type="button" variant="whatsapp" size="sm" className="w-full gap-1.5">
            <WhatsAppIcon className="h-4 w-4" /> Share on WhatsApp
          </Button>
        </a>
        <Button type="button" variant="outline" size="sm" onClick={nativeShare} className="w-full gap-1.5">
          <Share2 className="h-4 w-4" /> More options
        </Button>
      </div>
    </div>
  );
}
