import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { useEffect } from "react";
import { CheckCircle2, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { siteConfig } from "@/config/siteConfig";
import { formatCurrency } from "@/lib/formatCurrency";
import { ReferralCard } from "@/components/shared/ReferralCard";
import { useOrderHistory } from "@/store/orderHistory";
import { trackPurchase } from "@/lib/analytics";

const search = z.object({
  ref: z.string().optional(),
  amount: z.coerce.number().optional(),
  channel: z.enum(["whatsapp", "telegram"]).optional(),
});

export const Route = createFileRoute("/order-success")({
  validateSearch: (s) => search.parse(s),
  head: () => ({ meta: [{ title: "Order submitted — SoftProPay" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: SuccessPage,
});

function SuccessPage() {
  const { ref, amount, channel } = Route.useSearch();
  const navigate = useNavigate();
  const save = useOrderHistory((s) => s.save);
  const setStatus = useOrderHistory((s) => s.setStatus);
  const existing = useOrderHistory((s) => (ref ? s.orders[ref] : undefined));

  // Persist / hydrate order snapshot from sessionStorage (set at checkout time)
  useEffect(() => {
    if (!ref) return;

    // Fire GA4/Pixel purchase exactly once per order reference
    const purchaseKey = `dgs-purchase-tracked:${ref}`;
    const alreadyTracked = typeof sessionStorage !== "undefined" && sessionStorage.getItem(purchaseKey) === "1";

    if (existing) {
      if (existing.status === "received") setStatus(ref, "payment_sent");
      if (!alreadyTracked) {
        trackPurchase({
          transactionId: ref,
          value: existing.total,
          coupon: existing.coupon,
          items: existing.items.map((i: any) => ({
            id: i.id ?? i.productId ?? ref,
            name: i.title ?? i.name ?? "item",
            price: i.price ?? 0,
            quantity: i.quantity ?? 1,
            brand: i.brand,
          })),
        });
        sessionStorage.setItem(purchaseKey, "1");
      }
      return;
    }
    try {
      const raw = sessionStorage.getItem("dgs-last-order");
      if (!raw) return;
      const snap = JSON.parse(raw);
      if (snap.orderRef !== ref) return;
      save({
        ref,
        total: snap.total ?? amount ?? 0,
        subtotal: snap.subtotal ?? snap.total ?? 0,
        discount: snap.discount ?? 0,
        coupon: snap.coupon ?? null,
        channel: snap.channel ?? channel ?? "whatsapp",
        customer: {
          fullName: snap.customer?.fullName ?? "",
          phone: snap.customer?.phone ?? "",
          email: snap.customer?.email ?? "",
        },
        items: snap.items ?? [],
        status: "payment_sent",
      });
      if (!alreadyTracked) {
        trackPurchase({
          transactionId: ref,
          value: snap.total ?? amount ?? 0,
          coupon: snap.coupon ?? null,
          items: (snap.items ?? []).map((i: any) => ({
            id: i.id ?? i.productId ?? ref,
            name: i.title ?? i.name ?? "item",
            price: i.price ?? 0,
            quantity: i.quantity ?? 1,
            brand: i.brand,
          })),
        });
        sessionStorage.setItem(purchaseKey, "1");
      }
    } catch {
      /* ignore */
    }
  }, [ref, existing, amount, channel, save, setStatus]);

  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success/15">
            <CheckCircle2 className="h-8 w-8 text-success" />
          </div>
          <h1 className="mt-4 text-xl font-bold sm:text-2xl md:text-3xl">Your order is on its way</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We've received your payment details. Delivery to your {channel === "telegram" ? "Telegram" : "WhatsApp"} within 10 minutes.
          </p>
        </div>

        <div className="mt-6 rounded-2xl border bg-card p-5">
          <div className="grid gap-2 text-sm sm:grid-cols-3">
            <div><div className="text-xs text-muted-foreground">Order reference</div><div className="font-mono font-semibold">{ref ?? "—"}</div></div>
            <div><div className="text-xs text-muted-foreground">Total</div><div className="font-semibold">{formatCurrency(amount ?? 0)}</div></div>
            <div><div className="text-xs text-muted-foreground">Channel</div><div className="font-semibold capitalize">{channel ?? "—"}</div></div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>You'll see a live status timeline that updates as we verify payment and deliver your product.</span>
          </div>

          {ref && (
            <Button
              type="button"
              className="mt-3 w-full gap-1.5"
              onClick={() => navigate({ to: "/orders/$ref", params: { ref } })}
            >
              View live order status <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>

        <div className="mt-6">
          <ReferralCard />
        </div>

        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <a href={`https://wa.me/${siteConfig.whatsappNumber}`} target="_blank" rel="noreferrer">
            <Button variant="whatsapp" size="lg" className="w-full gap-2 sm:w-auto"><WhatsAppIcon className="h-5 w-5" /> Contact WhatsApp</Button>
          </a>
          <a href={`https://t.me/${siteConfig.telegramUsername}`} target="_blank" rel="noreferrer">
            <Button variant="telegram" size="lg" className="w-full gap-2 sm:w-auto"><TelegramIcon className="h-5 w-5" /> Contact Telegram</Button>
          </a>
          <Link to="/products"><Button variant="outline" size="lg" className="w-full sm:w-auto">Back to products</Button></Link>
        </div>
      </div>
    </div>
  );
}
