import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCart, cartTotal } from "@/store/cart";
import { useCoupon, computeDiscount, WELCOME_COUPON } from "@/store/coupon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { formatCurrency, generateOrderReference } from "@/lib/formatCurrency";
import { buildOrderMessage, whatsappLink, telegramLink } from "@/lib/generateOrderMessage";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { ProductLogo } from "@/components/product/ProductLogo";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, useMemo, useState } from "react";
import { Gift, X, Tag } from "lucide-react";
import { toast } from "sonner";

const LS_KEY = "dgs-last-customer";

const schema = z.object({
  fullName: z.string().trim().min(2, "Please enter your name").max(120),
  phone: z.string().trim().min(6, "Please enter your WhatsApp number").max(20),
  channel: z.enum(["whatsapp", "telegram"]),
  email: z.string().trim().email("Enter a valid email").max(254).optional().or(z.literal("")),
  note: z.string().max(500).optional(),
});
type FormData = z.infer<typeof schema>;

export const Route = createFileRoute("/order")({
  head: () => ({
    meta: [
      { title: "Checkout — DigitalStore BD" },
      { name: "description", content: "Fast, guest-friendly checkout. Just your name and WhatsApp number." },
    ],
  }),
  component: OrderPage,
});

function OrderPage() {
  const items = useCart((s) => s.items);
  const subtotal = cartTotal(items);
  const { applied, apply, remove, markUsed } = useCoupon();
  const [couponInput, setCouponInput] = useState("");
  const discount = computeDiscount(subtotal, applied);
  const total = Math.max(0, subtotal - discount);
  const orderRef = useMemo(() => generateOrderReference(), []);
  const navigate = useNavigate();
  const [showOptional, setShowOptional] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { channel: "whatsapp", fullName: "", phone: "", email: "", note: "" },
  });

  // Prefill from last-used customer info
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<FormData>;
      if (saved.fullName) form.setValue("fullName", saved.fullName);
      if (saved.phone) form.setValue("phone", saved.phone);
      if (saved.email) {
        form.setValue("email", saved.email);
        setShowOptional(true);
      }
      if (saved.channel === "whatsapp" || saved.channel === "telegram") {
        form.setValue("channel", saved.channel);
      }
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (items.length === 0) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="text-2xl font-bold">No items to order</h1>
        <Link to="/products">
          <Button className="mt-4">Browse products</Button>
        </Link>
      </div>
    );
  }

  const submit = (data: FormData) => {
    const channel = data.channel;
    const noteWithCoupon = [
      data.note,
      applied ? `Coupon: ${applied.code} (−${formatCurrency(discount)})` : null,
    ]
      .filter(Boolean)
      .join(" | ");
    const message = buildOrderMessage({
      items,
      total,
      orderReference: orderRef,
      customer: {
        fullName: data.fullName,
        phone: data.phone,
        email: data.email || "",
        preferredContact: channel,
        note: noteWithCoupon || undefined,
      },
      deliveryMethod: channel,
    });
    const url = channel === "whatsapp" ? whatsappLink(message) : telegramLink(message);
    if (typeof window !== "undefined") {
      // Persist for next-time prefill
      try {
        localStorage.setItem(
          LS_KEY,
          JSON.stringify({
            fullName: data.fullName,
            phone: data.phone,
            email: data.email || "",
            channel,
          }),
        );
      } catch {
        /* ignore */
      }
      sessionStorage.setItem(
        "dgs-last-order",
        JSON.stringify({ orderRef, total, subtotal, discount, coupon: applied?.code ?? null, items, customer: data, channel }),
      );
      window.open(url, "_blank");
    }
    if (applied) markUsed();
    navigate({ to: "/payment", search: { ref: orderRef, amount: total } });
  };

  const channel = form.watch("channel");

  return (
    <div className="container-page py-8 pb-20 sm:pb-8">
      <h1 className="mb-1 text-xl font-bold sm:text-2xl md:text-3xl">Fast checkout</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        No signup required — we&apos;ll deliver on your chosen channel within minutes.
      </p>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <form className="rounded-2xl border bg-card p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Your details</h2>
          <p className="text-xs text-muted-foreground">Only 3 quick fields. Everything else is optional.</p>

          <div className="mt-4 space-y-4">
            {/* 1. Name */}
            <div>
              <Label htmlFor="fullName">
                Full name <span className="text-destructive">*</span>
              </Label>
              <Input id="fullName" autoComplete="name" {...form.register("fullName")} />
              {form.formState.errors.fullName && (
                <p className="mt-1 text-xs text-destructive">{form.formState.errors.fullName.message}</p>
              )}
            </div>

            {/* 2. WhatsApp number */}
            <div>
              <Label htmlFor="phone">
                WhatsApp number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="017XXXXXXXX"
                {...form.register("phone")}
              />
              {form.formState.errors.phone && (
                <p className="mt-1 text-xs text-destructive">{form.formState.errors.phone.message}</p>
              )}
            </div>

            {/* 3. Delivery / send channel */}
            <div>
              <Label>
                Send order via <span className="text-destructive">*</span>
              </Label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => form.setValue("channel", "whatsapp", { shouldValidate: true })}
                  className={`flex items-center justify-center gap-2 rounded-md border p-3 text-sm font-medium transition-colors ${
                    channel === "whatsapp" ? "border-primary bg-primary/5 text-primary" : "hover:bg-accent"
                  }`}
                >
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => form.setValue("channel", "telegram", { shouldValidate: true })}
                  className={`flex items-center justify-center gap-2 rounded-md border p-3 text-sm font-medium transition-colors ${
                    channel === "telegram" ? "border-primary bg-primary/5 text-primary" : "hover:bg-accent"
                  }`}
                >
                  <TelegramIcon className="h-4 w-4" /> Telegram
                </button>
              </div>
            </div>

            {/* Optional fields, collapsed */}
            {!showOptional ? (
              <button
                type="button"
                onClick={() => setShowOptional(true)}
                className="text-xs font-medium text-primary hover:underline"
              >
                + Add email or a note (optional)
              </button>
            ) : (
              <div className="space-y-4 rounded-lg border border-dashed p-4">
                <div>
                  <Label htmlFor="email">Email (optional)</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="For receipt / backup delivery"
                    {...form.register("email")}
                  />
                  {form.formState.errors.email && (
                    <p className="mt-1 text-xs text-destructive">{form.formState.errors.email.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="note">Note (optional)</Label>
                  <Textarea id="note" rows={3} {...form.register("note")} placeholder="Anything we should know?" />
                </div>
              </div>
            )}
          </div>

          <div className="mt-6">
            <Button
              type="button"
              variant={channel === "telegram" ? "telegram" : "whatsapp"}
              size="lg"
              className="w-full gap-2"
              onClick={form.handleSubmit(submit)}
            >
              {channel === "telegram" ? (
                <>
                  <TelegramIcon className="h-5 w-5" /> Continue with Telegram
                </>
              ) : (
                <>
                  <WhatsAppIcon className="h-5 w-5" /> Continue with WhatsApp
                </>
              )}
            </Button>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              No account needed — checkout as guest.
            </p>
          </div>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border bg-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm font-semibold">Order #{orderRef}</div>
              <Link to="/cart" className="text-xs text-primary hover:underline">
                Edit
              </Link>
            </div>
            <div className="space-y-3">
              {items.map((it) => (
                <div key={it.id} className="flex gap-3">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-accent text-2xl [&_img]:h-8 [&_img]:w-8">
                    <ProductLogo logo={it.logo} alt={it.title} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{it.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {it.packageName} × {it.quantity}
                    </div>
                  </div>
                  <div className="text-sm font-semibold">{formatCurrency(it.price * it.quantity)}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t pt-3 text-sm">
              <div className="flex items-baseline justify-between">
                <span>Total</span>
                <span className="text-xl font-bold text-primary">{formatCurrency(subtotal)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
