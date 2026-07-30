import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Loader2, Clock, ArrowRight, PackageCheck } from "lucide-react";
import { useOrderHistory, ORDER_STEPS, statusIndex, type OrderStatus } from "@/store/orderHistory";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { siteConfig } from "@/config/siteConfig";
import { formatCurrency } from "@/lib/formatCurrency";
import { ReferralCard } from "@/components/shared/ReferralCard";

import { RouteError } from "@/components/shared/RouteError";

export const Route = createFileRoute("/orders/$ref")({
  head: ({ params }) => ({
    meta: [{ title: `Order ${params.ref} — SoftProPay` }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: OrderStatusPage,
  errorComponent: ({ error, reset }) => (
    <RouteError error={error} reset={reset} boundary="order-status" />
  ),
});

function fmtTime(ts: number) {
  return new Date(ts).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function autoAdvance(current: OrderStatus, ageMs: number): OrderStatus {
  // Client-side promise: after payment_sent, auto-move to processing after 3 minutes
  // (matches admin's typical manual verification window). Delivered is set on user confirm.
  if (current === "payment_sent" && ageMs > 3 * 60 * 1000) return "processing";
  return current;
}

function OrderStatusPage() {
  const { ref } = Route.useParams();
  const order = useOrderHistory((s) => s.orders[ref]);
  const setStatus = useOrderHistory((s) => s.setStatus);
  const [, force] = useState(0);

  // Live tick — re-render every 10s so time labels + auto-advance stay fresh
  useEffect(() => {
    const t = setInterval(() => force((x) => x + 1), 10_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!order) return;
    const advanced = autoAdvance(order.status, Date.now() - order.updatedAt);
    if (advanced !== order.status) setStatus(ref, advanced);
  }, [order, ref, setStatus]);

  if (!order) {
    return (
      <div className="container-page py-12">
        <div className="mx-auto max-w-lg rounded-2xl border bg-card p-6 text-center">
          <h1 className="text-xl font-bold">Order not found on this device</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We can't find order <span className="font-mono font-semibold">{ref}</span> in your browser.
            If you placed it from another device, please contact us and we'll share the status.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <a href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(`Hi, order status check: ${ref}`)}`} target="_blank" rel="noreferrer">
              <Button variant="whatsapp" className="gap-2"><WhatsAppIcon className="h-4 w-4" /> Ask on WhatsApp</Button>
            </a>
            <Link to="/products"><Button variant="outline">Browse products</Button></Link>
          </div>
        </div>
      </div>
    );
  }

  const currentIdx = statusIndex(order.status);
  const msg = `Hi, quick update on order ${order.ref}?`;
  const waUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  const tgUrl = `https://t.me/${siteConfig.telegramUsername}`;

  return (
    <div className="container-page py-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2 py-0.5 font-medium text-success">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" /> Live
          </span>
          <span>Auto-updates every few seconds</span>
        </div>

        <div className="rounded-2xl border bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-xs text-muted-foreground">Order reference</div>
              <div className="font-mono text-lg font-bold">{order.ref}</div>
              <div className="mt-1 text-xs text-muted-foreground">
                Placed {fmtTime(order.createdAt)} · Updated {fmtTime(order.updatedAt)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-muted-foreground">Total</div>
              <div className="text-lg font-bold">{formatCurrency(order.total)}</div>
              {order.coupon && (
                <div className="text-[11px] text-success">Coupon {order.coupon} applied</div>
              )}
            </div>
          </div>

          <ol className="mt-6 space-y-4">
            {ORDER_STEPS.map((step, i) => {
              const done = i < currentIdx;
              const current = i === currentIdx;
              return (
                <li key={step.key} className="flex items-start gap-3">
                  <div className="relative flex flex-col items-center">
                    {done ? (
                      <CheckCircle2 className="h-6 w-6 text-success" />
                    ) : current ? (
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    ) : (
                      <Circle className="h-6 w-6 text-muted-foreground/40" />
                    )}
                    {i < ORDER_STEPS.length - 1 && (
                      <div className={`mt-1 h-8 w-0.5 ${done ? "bg-success" : "bg-border"}`} />
                    )}
                  </div>
                  <div className="flex-1 pb-2">
                    <div className={`text-sm font-semibold ${current ? "text-primary" : done ? "" : "text-muted-foreground"}`}>
                      {step.label}
                      {current && <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">In progress</span>}
                    </div>
                    <div className="text-xs text-muted-foreground">{step.hint}</div>
                  </div>
                </li>
              );
            })}
          </ol>

          {order.status !== "delivered" ? (
            <div className="mt-4 rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
              <Clock className="mr-1 inline h-3.5 w-3.5" /> Most orders are delivered within 10 minutes of payment verification.
            </div>
          ) : (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-success/40 bg-success/5 p-3 text-sm text-success">
              <PackageCheck className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Delivered! Check your {order.channel === "telegram" ? "Telegram" : "WhatsApp"} for the product details.</span>
            </div>
          )}

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <a href={waUrl} target="_blank" rel="noreferrer">
              <Button variant="whatsapp" className="w-full gap-1.5"><WhatsAppIcon className="h-4 w-4" /> Chat on WhatsApp</Button>
            </a>
            <a href={tgUrl} target="_blank" rel="noreferrer">
              <Button variant="telegram" className="w-full gap-1.5"><TelegramIcon className="h-4 w-4" /> Chat on Telegram</Button>
            </a>
          </div>

          {order.status === "processing" && (
            <button
              type="button"
              onClick={() => setStatus(ref, "delivered")}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed py-2 text-xs font-medium text-muted-foreground hover:bg-accent"
            >
              I received my product <ArrowRight className="h-3 w-3" />
            </button>
          )}
        </div>

        <div className="mt-6">
          <ReferralCard />
        </div>

        <div className="mt-6 text-center">
          <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground">
            ← Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
