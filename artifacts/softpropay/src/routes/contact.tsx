import { createFileRoute } from "@tanstack/react-router";
import { siteConfig } from "@/config/siteConfig";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/shared/CopyButton";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { Clock, Mail, MessageCircle } from "lucide-react";
import { canonicalUrl, getPageGraph, jsonLdScript, ENTITY_IDS } from "@/lib/schema";

export const Route = createFileRoute("/contact")({
  head: () => {
    const url = canonicalUrl("/contact");
    const title = "Contact SoftProPay — WhatsApp & Telegram Support";
    const description = "Contact SoftProPay on WhatsApp +8801734222467 or Telegram @Sabbirnde. Fast replies for orders, payments and delivery help.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [jsonLdScript(getPageGraph("/contact", title, description, "ContactPage", ENTITY_IDS.support))],
    };
  },
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="container-page py-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-xl font-bold sm:text-2xl md:text-3xl">Contact us</h1>
        <p className="mt-1 text-sm text-muted-foreground">The fastest way to reach us is on WhatsApp or Telegram.</p>

        <div className="mt-6 grid gap-4">
          <div className="rounded-2xl border bg-card p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-whatsapp text-whatsapp-foreground"><WhatsAppIcon className="h-5 w-5" /></div>
              <div>
                <div className="font-semibold">Message on WhatsApp</div>
                <div className="text-xs text-muted-foreground">{siteConfig.whatsappDisplayNumber}</div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={`https://wa.me/${siteConfig.whatsappNumber}`} target="_blank" rel="noreferrer">
                <Button variant="whatsapp" size="lg" className="gap-2"><WhatsAppIcon className="h-5 w-5" /> Open WhatsApp</Button>
              </a>
              <CopyButton value={siteConfig.whatsappDisplayNumber} label="Copy number" />
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-telegram text-telegram-foreground"><TelegramIcon className="h-5 w-5" /></div>
              <div>
                <div className="font-semibold">Message on Telegram</div>
                <div className="text-xs text-muted-foreground">{siteConfig.telegramDisplayName}</div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={`https://t.me/${siteConfig.telegramUsername}`} target="_blank" rel="noreferrer">
                <Button variant="telegram" size="lg" className="gap-2"><TelegramIcon className="h-5 w-5" /> Open Telegram</Button>
              </a>
              <CopyButton value={siteConfig.telegramDisplayName} label="Copy username" />
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent text-accent-foreground"><Mail className="h-5 w-5" /></div>
              <div>
                <div className="font-semibold">Email (optional)</div>
                <a className="text-xs text-primary hover:underline" href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-muted/40 p-5 text-sm text-muted-foreground">
            <div className="flex items-center gap-2"><Clock className="h-4 w-4" /> {siteConfig.businessHours}</div>
            <div className="mt-1 flex items-center gap-2"><MessageCircle className="h-4 w-4" /> {siteConfig.averageResponseTime}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
