import { useState } from "react";
import { Copy, Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { withUtm } from "@/lib/utm";

type Props = {
  url: string; // absolute URL to share
  title: string;
  text?: string;
  compact?: boolean;
};

/**
 * Social share bar targeting our actual traffic sources:
 * WhatsApp, Messenger, Facebook, Telegram, plus Copy link.
 * Every outgoing link is tagged with utm so we can measure viral spread.
 */
export function ShareBar({ url, title, text, compact = false }: Props) {
  const [copied, setCopied] = useState(false);
  const message = text ?? title;

  const share = async () => {
    const canNative = typeof navigator !== "undefined" && "share" in navigator;
    if (canNative) {
      try {
        await (navigator as Navigator & { share: (d: ShareData) => Promise<void> }).share({
          title, text: message, url: withUtm(url, "native_share"),
        });
        return;
      } catch { /* user cancelled */ }
    }
    copy();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(withUtm(url, "copy_link"));
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy — please try again");
    }
  };

  const wa = `https://wa.me/?text=${encodeURIComponent(`${message}\n\n${withUtm(url, "whatsapp")}`)}`;
  const tg = `https://t.me/share/url?url=${encodeURIComponent(withUtm(url, "telegram"))}&text=${encodeURIComponent(message)}`;
  const fb = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(withUtm(url, "facebook"))}`;
  const msg = `https://www.facebook.com/dialog/send?link=${encodeURIComponent(withUtm(url, "messenger"))}&app_id=140586622674265&redirect_uri=${encodeURIComponent(url)}`;

  const btn = "inline-flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-accent sm:text-xs";

  if (compact) return <div className="flex flex-wrap items-center gap-1">
    <span className="mr-2 text-xs text-muted-foreground">Share product</span>
    <Button variant="ghost" size="icon" title="Share product" aria-label="Share product" onClick={share}><Share2 /></Button>
    <Button asChild variant="ghost" size="icon"><a href={wa} target="_blank" rel="noopener noreferrer" title="Share on WhatsApp" aria-label="Share on WhatsApp"><WhatsAppIcon className="text-whatsapp" /></a></Button>
    <Button asChild variant="ghost" size="icon"><a href={tg} target="_blank" rel="noopener noreferrer" title="Share on Telegram" aria-label="Share on Telegram"><TelegramIcon className="text-telegram" /></a></Button>
    <Button variant="ghost" size="icon" title={copied ? "Link copied" : "Copy product link"} aria-label={copied ? "Link copied" : "Copy product link"} onClick={copy}>{copied ? <Check className="text-success" /> : <Copy />}</Button>
  </div>;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Share</span>
      <button type="button" onClick={share} className={btn} aria-label="Share via device">
        <span className="grid h-4 w-4 place-items-center rounded-full bg-primary/10 text-primary">↗</span>
        Share
      </button>
      <a href={wa} target="_blank" rel="noreferrer noopener" className={btn}>
        <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" /> WhatsApp
      </a>
      <a href={msg} target="_blank" rel="noreferrer noopener" className={btn}>
        <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-[#0084FF] text-[9px] font-bold text-white">M</span>
        Messenger
      </a>
      <a href={fb} target="_blank" rel="noreferrer noopener" className={btn}>
        <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-[#1877F2] text-[9px] font-bold text-white">f</span>
        Facebook
      </a>
      <a href={tg} target="_blank" rel="noreferrer noopener" className={btn}>
        <TelegramIcon className="h-3.5 w-3.5 text-[#229ED9]" /> Telegram
      </a>
      <button type="button" onClick={copy} className={btn}>
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}
