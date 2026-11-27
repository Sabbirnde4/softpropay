import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { siteConfig } from "@/config/siteConfig";
import { CheckCircle2, Circle } from "lucide-react";
import { canonicalUrl, getPageGraph, jsonLdScript } from "@/lib/schema";

export const Route = createFileRoute("/track-order")({
  head: () => {
    const url = canonicalUrl("/track-order");
    const title = "Track Your Order — SoftProPay";
    const description =
      "Find order tracking and WhatsApp or Telegram support contact options for your SoftProPay purchase.";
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
      scripts: [jsonLdScript(getPageGraph("/track-order", title, description))],
    };
  },
  component: TrackOrderPage,
});

const steps = [
  "Order received",
  "Awaiting payment",
  "Payment submitted",
  "Verification in progress",
  "Payment verified",
  "Product processing",
  "Product delivered",
  "Order completed",
];

function TrackOrderPage() {
  const [ref, setRef] = useState("");
  const [phone, setPhone] = useState("");
  const [shown, setShown] = useState<{ ref: string; current: number } | null>(null);

  return (
    <div className="container-page py-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-xl font-bold sm:text-2xl md:text-3xl">Track your order</h1>
        <p className="mt-1 text-sm text-muted-foreground">Enter your order reference and phone number.</p>

        <form
          className="mt-6 grid gap-3 rounded-2xl border bg-card p-5 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (ref && phone) setShown({ ref, current: 3 });
          }}
        >
          <div>
            <Label htmlFor="ref">Order reference</Label>
            <Input id="ref" placeholder="DGS-XXXXX" value={ref} onChange={(e) => setRef(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="phone">Phone number</Label>
            <Input id="phone" placeholder="017XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <Button type="submit" className="sm:col-span-2">Track order</Button>
        </form>

        {shown && (
          <div className="mt-6 rounded-2xl border bg-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground">Order reference</div>
                <div className="font-mono text-lg font-semibold">{shown.ref}</div>
              </div>
              <div className="flex gap-2">
                <a href={`https://wa.me/${siteConfig.whatsappNumber}`} target="_blank" rel="noreferrer"><Button variant="whatsapp" size="sm" className="gap-1.5"><WhatsAppIcon className="h-4 w-4" /> WhatsApp</Button></a>
                <a href={`https://t.me/${siteConfig.telegramUsername}`} target="_blank" rel="noreferrer"><Button variant="telegram" size="sm" className="gap-1.5"><TelegramIcon className="h-4 w-4" /> Telegram</Button></a>
              </div>
            </div>
            <ol className="space-y-3">
              {steps.map((s, i) => {
                const done = i <= shown.current;
                const current = i === shown.current;
                return (
                  <li key={s} className="flex items-center gap-3">
                    {done ? <CheckCircle2 className="h-5 w-5 text-success" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                    <span className={current ? "font-semibold" : done ? "" : "text-muted-foreground"}>{s}</span>
                    {current && <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">Current</span>}
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 text-xs text-muted-foreground">This is a demo status timeline. Real order tracking will be available once accounts and backend are enabled.</p>
          </div>
        )}
      </div>
    </div>
  );
}
