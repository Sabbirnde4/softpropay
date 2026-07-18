import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { siteConfig } from "@/config/siteConfig";
import { formatCurrency } from "@/lib/formatCurrency";

const search = z.object({
  ref: z.string().optional(),
  amount: z.coerce.number().optional(),
  channel: z.enum(["whatsapp", "telegram"]).optional(),
});

export const Route = createFileRoute("/order-success")({
  validateSearch: (s) => search.parse(s),
  head: () => ({ meta: [{ title: "Order submitted — DigitalStore BD" }] }),
  component: SuccessPage,
});

const steps = [
  "Order created",
  "Payment instructions sent",
  "Payment submitted",
  "Payment under review",
  "Payment verified",
  "Product processing",
  "Product delivered",
];

function SuccessPage() {
  const { ref, amount, channel } = Route.useSearch();
  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success/15">
          <CheckCircle2 className="h-8 w-8 text-success" />
        </div>
        <h1 className="mt-4 text-xl font-bold sm:text-2xl md:text-3xl">Your order request has been prepared</h1>
        <p className="mt-2 text-sm text-muted-foreground">Complete the Send Money payment and submit the transaction details through {channel === "telegram" ? "Telegram" : "WhatsApp"}.</p>

        <div className="mt-6 rounded-2xl border bg-card p-5 text-left">
          <div className="grid gap-2 text-sm sm:grid-cols-3">
            <div><div className="text-xs text-muted-foreground">Order reference</div><div className="font-mono font-semibold">{ref ?? "—"}</div></div>
            <div><div className="text-xs text-muted-foreground">Total</div><div className="font-semibold">{formatCurrency(amount ?? 0)}</div></div>
            <div><div className="text-xs text-muted-foreground">Channel</div><div className="font-semibold capitalize">{channel ?? "—"}</div></div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border bg-card p-5 text-left">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Clock className="h-4 w-4 text-primary" /> Order status</div>
          <ol className="space-y-2 text-sm">
            {steps.map((s, i) => (
              <li key={s} className="flex items-center gap-2">
                <span className={`grid h-6 w-6 place-items-center rounded-full border text-xs font-bold ${i <= 2 ? "bg-primary text-primary-foreground border-primary" : "text-muted-foreground"}`}>{i + 1}</span>
                <span className={i <= 2 ? "font-medium" : "text-muted-foreground"}>{s}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <a href={`https://wa.me/${siteConfig.whatsappNumber}`} target="_blank" rel="noreferrer"><Button variant="whatsapp" size="lg" className="gap-2"><WhatsAppIcon className="h-5 w-5" /> Contact on WhatsApp</Button></a>
          <a href={`https://t.me/${siteConfig.telegramUsername}`} target="_blank" rel="noreferrer"><Button variant="telegram" size="lg" className="gap-2"><TelegramIcon className="h-5 w-5" /> Contact on Telegram</Button></a>
          <Link to="/products"><Button variant="outline" size="lg">Back to products</Button></Link>
        </div>
      </div>
    </div>
  );
}
