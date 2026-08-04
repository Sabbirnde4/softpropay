import { createFileRoute } from "@tanstack/react-router";
import { siteConfig } from "@/config/siteConfig";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/shared/CopyButton";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { Clock, MessageCircle } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { faqs } from "@/data/faqs";

export const Route = createFileRoute("/support")({
  head: () => {
    const url = "https://softpropay.lovable.app/support";
    const title = "Support — WhatsApp & Telegram Help | SoftProPay";
    const description = "Get order, payment and delivery help from SoftProPay via WhatsApp +8801734222467 or Telegram @Sabbirnde. Fast replies daily.";
    const supportFaqs = faqs.slice(0, 8);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: supportFaqs.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          }),
        },
      ],
    };
  },
  component: SupportPage,
});

function SupportPage() {
  return (
    <div className="container-page py-8">
      <h1 className="text-xl font-bold sm:text-2xl md:text-3xl">Support</h1>
      <p className="mt-1 text-sm text-muted-foreground">Reach us on WhatsApp or Telegram — we respond quickly during business hours.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-whatsapp text-whatsapp-foreground"><WhatsAppIcon className="h-5 w-5" /></div>
            <div>
              <div className="font-semibold">WhatsApp Support</div>
              <div className="text-xs text-muted-foreground">{siteConfig.whatsappDisplayNumber}</div>
            </div>
          </div>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><Clock className="h-4 w-4" /> {siteConfig.businessHours}</li>
            <li className="flex items-center gap-2"><MessageCircle className="h-4 w-4" /> {siteConfig.averageResponseTime}</li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`https://wa.me/${siteConfig.whatsappNumber}`} target="_blank" rel="noreferrer">
              <Button variant="whatsapp" className="gap-2"><WhatsAppIcon className="h-4 w-4" /> Open WhatsApp</Button>
            </a>
            <CopyButton value={siteConfig.whatsappDisplayNumber} label="Copy number" />
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-telegram text-telegram-foreground"><TelegramIcon className="h-5 w-5" /></div>
            <div>
              <div className="font-semibold">Telegram Support</div>
              <div className="text-xs text-muted-foreground">{siteConfig.telegramDisplayName}</div>
            </div>
          </div>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><Clock className="h-4 w-4" /> {siteConfig.businessHours}</li>
            <li className="flex items-center gap-2"><MessageCircle className="h-4 w-4" /> {siteConfig.averageResponseTime}</li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`https://t.me/${siteConfig.telegramUsername}`} target="_blank" rel="noreferrer">
              <Button variant="telegram" className="gap-2"><TelegramIcon className="h-4 w-4" /> Open Telegram</Button>
            </a>
            <CopyButton value={siteConfig.telegramDisplayName} label="Copy username" />
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {["Product support", "Payment support", "Activation support", "Delivery & replacement"].map((t) => (
          <div key={t} className="rounded-xl border bg-card p-4">
            <div className="text-sm font-semibold">{t}</div>
            <div className="mt-1 text-xs text-muted-foreground">Message us on WhatsApp or Telegram with your order reference.</div>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <h2 className="text-xl font-bold">Common questions</h2>
        <div className="mt-3 rounded-2xl border bg-card p-2 sm:p-4">
          <Accordion type="single" collapsible>
            {faqs.slice(0, 8).map((f) => (
              <AccordionItem key={f.id} value={f.id}>
                <AccordionTrigger className="text-left">{f.question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
}
