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
import { Gift, X, Tag, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { PaymentIcons } from "@/components/shared/PaymentIcons";
import { getAttribution } from "@/lib/utm";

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
    mode: "onBlur",
    reValidateMode: "onBlur",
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
    const referredBy = (typeof window !== "undefined"
      ? (() => { try { return JSON.parse(localStorage.getItem("dgs-referral") || "{}")?.state?.referredBy || null; } catch { return null; } })()
      : null);
    const att = getAttribution();
    const attSummary = att
      ? `Source: ${att.source}${att.campaign ? ` (${att.campaign})` : ""}${att.medium ? ` / ${att.medium}` : ""}`
      : null;
    const noteWithCoupon = [
      data.note,
      applied ? `Coupon: ${applied.code} (−${formatCurrency(discount)})` : null,
      referredBy ? `Referred by: ${referredBy}` : null,
      attSummary,
    ]
      .filter(Boolean)
      .join(" | ");
    const message = buildOrderMessage({
      items,
      total,
      subtotal,
      discount: discount || undefined,
      couponCode: applied?.code,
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
    <div
      className="container-page py-5 sm:py-8"
      style={{ paddingBottom: "calc(9rem + env(safe-area-inset-bottom))" }}
    >
      <h1 className="mb-1 text-xl font-bold sm:text-2xl md:text-3xl">Fast checkout</h1>
      <p className="mb-3 text-xs text-muted-foreground sm:mb-6 sm:text-sm">
        No signup — delivered on your chosen channel within minutes.
      </p>

      {/* Compact mobile order summary — collapsible, above the form */}
      <details className="group mb-3 rounded-xl border bg-card lg:hidden" open>
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-3 [&::-webkit-details-marker]:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-accent [&_img]:h-6 [&_img]:w-6">
              <ProductLogo logo={items[0].logo} alt={items[0].title} />
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold">
                {items[0].title}{items.length > 1 ? ` +${items.length - 1} more` : ""}
              </div>
              <div className="text-[10px] text-muted-foreground">Order #{orderRef} · Tap for details</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-right">
            <div>
              <div className="text-base font-bold leading-none text-primary">{formatCurrency(total)}</div>
              {discount > 0 && (
                <div className="mt-0.5 text-[10px] font-medium text-emerald-600">You save {formatCurrency(discount)}</div>
              )}
            </div>
            <svg className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
          </div>
        </summary>
        <div className="space-y-2 border-t px-3 py-3">
          {items.map((it) => (
            <div key={it.id} className="flex items-center gap-2 text-xs">
              <div className="min-w-0 flex-1 truncate">
                <span className="font-medium">{it.title}</span>
                <span className="text-muted-foreground"> · {it.packageName} × {it.quantity}</span>
              </div>
              <div className="shrink-0 font-semibold">{formatCurrency(it.price * it.quantity)}</div>
            </div>
          ))}
          <div className="mt-2 border-t pt-2 space-y-1 text-xs">
            <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600"><span>Discount ({applied?.percentOff}%)</span><span>−{formatCurrency(discount)}</span></div>
            )}
            <div className="flex justify-between border-t pt-1.5 text-sm font-semibold"><span>Total</span><span className="text-primary">{formatCurrency(total)}</span></div>
          </div>

          {/* Coupon — accessible on mobile without scrolling to aside */}
          {applied ? (
            <div className="mt-2 flex items-center justify-between rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
              <div className="flex min-w-0 items-center gap-1.5 text-[11px]">
                <Tag className="h-3 w-3 shrink-0" />
                <span className="truncate font-medium"><span className="font-mono">{applied.code}</span> applied</span>
              </div>
              <button type="button" onClick={() => { remove(); toast.message("Coupon removed"); }} className="rounded p-1 hover:bg-emerald-100 dark:hover:bg-emerald-900/40" aria-label="Remove coupon">
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <div className="mt-2 flex gap-2">
              <div className="relative flex-1">
                <Gift className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Coupon code"
                  className="h-9 pl-7 text-sm"
                  autoCapitalize="characters"
                />
              </div>
              <Button type="button" variant="outline" size="sm" className="h-9" onClick={() => {
                if (couponInput.trim() === WELCOME_COUPON.code) {
                  apply(WELCOME_COUPON); toast.success("WELCOME10 applied — 10% off!"); setCouponInput("");
                } else { toast.error("Invalid coupon code"); }
              }}>Apply</Button>
            </div>
          )}
        </div>
      </details>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:gap-8">
        <form className="rounded-2xl border bg-card p-3 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-base font-semibold sm:text-lg">Your details</h2>
              <p className="text-[11px] text-muted-foreground sm:text-xs">3 quick fields — everything else is optional.</p>
            </div>
            <div className="hidden shrink-0 items-center gap-1 rounded-full border bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 sm:flex">
              <ShieldCheck className="h-3 w-3" /> Secure
            </div>
          </div>

          <div className="mt-3 space-y-3 sm:mt-4 sm:space-y-4">
            {/* 1. Name */}
            <div>
              <Label htmlFor="fullName" className="text-xs sm:text-sm">
                Full name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="fullName"
                autoComplete="name"
                placeholder="e.g. Rahim Ahmed"
                className="mt-1 h-12 text-base sm:h-10 sm:text-sm"
                {...form.register("fullName")}
              />
              {form.formState.errors.fullName && (
                <p className="mt-1 text-xs text-destructive">{form.formState.errors.fullName.message}</p>
              )}
            </div>

            {/* 2. WhatsApp number */}
            <div>
              <Label htmlFor="phone" className="text-xs sm:text-sm">
                WhatsApp number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="017XXXXXXXX"
                className="mt-1 h-12 text-base sm:h-10 sm:text-sm"
                {...form.register("phone")}
              />
              {form.formState.errors.phone && (
                <p className="mt-1 text-xs text-destructive">{form.formState.errors.phone.message}</p>
              )}
            </div>

            {/* 3. Delivery / send channel */}
            <div>
              <Label htmlFor="channel" className="text-xs sm:text-sm">
                Send order via <span className="text-destructive">*</span>
              </Label>
              {/* Mobile: two large tap targets */}
              <div className="mt-1.5 grid grid-cols-2 gap-2 sm:hidden">
                <button
                  type="button"
                  onClick={() => form.setValue("channel", "whatsapp", { shouldValidate: true })}
                  className={`flex h-12 items-center justify-center gap-1.5 rounded-md border text-sm font-medium ${
                    channel === "whatsapp" ? "border-primary bg-primary/5 text-primary" : "bg-background"
                  }`}
                >
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => form.setValue("channel", "telegram", { shouldValidate: true })}
                  className={`flex h-12 items-center justify-center gap-1.5 rounded-md border text-sm font-medium ${
                    channel === "telegram" ? "border-primary bg-primary/5 text-primary" : "bg-background"
                  }`}
                >
                  <TelegramIcon className="h-4 w-4" /> Telegram
                </button>
              </div>
              {/* Rich toggle on tablet+ */}
              <div className="mt-2 hidden grid-cols-2 gap-2 sm:grid">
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
              <div className="space-y-3 rounded-lg border border-dashed p-3 sm:space-y-4 sm:p-4">
                <div>
                  <Label htmlFor="email" className="text-xs sm:text-sm">Email (optional)</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="For receipt / backup delivery"
                    className="mt-1 h-12 text-base sm:h-10 sm:text-sm"
                    {...form.register("email")}
                  />
                  {form.formState.errors.email && (
                    <p className="mt-1 text-xs text-destructive">{form.formState.errors.email.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="note" className="text-xs sm:text-sm">Note (optional)</Label>
                  <Textarea id="note" rows={3} className="mt-1 text-base sm:text-sm" {...form.register("note")} placeholder="Anything we should know?" />
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 hidden sm:block">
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

        {/* Mobile-only trust strip */}
        <div className="rounded-2xl border bg-card p-3 lg:hidden">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <ShieldCheck className="h-3 w-3 text-emerald-600" /> We accept
          </div>
          <PaymentIcons size="sm" />
        </div>

        <aside className="hidden space-y-4 lg:sticky lg:top-24 lg:block lg:self-start">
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
            <div className="mt-4 space-y-2 border-t pt-3 text-sm">
              {/* Coupon row */}
              {applied ? (
                <div className="flex items-center justify-between rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <div className="flex min-w-0 items-center gap-2">
                    <Tag className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate text-xs font-medium">
                      <span className="font-mono">{applied.code}</span> · {applied.label}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      remove();
                      toast.message("Coupon removed");
                    }}
                    className="rounded p-1 text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900/40"
                    aria-label="Remove coupon"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Gift className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon code"
                      className="h-9 pl-8 text-sm"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9"
                    onClick={() => {
                      if (couponInput.trim() === WELCOME_COUPON.code) {
                        apply(WELCOME_COUPON);
                        toast.success("WELCOME10 applied — 10% off!");
                        setCouponInput("");
                      } else {
                        toast.error("Invalid coupon code");
                      }
                    }}
                  >
                    Apply
                  </Button>
                </div>
              )}

              <div className="flex items-baseline justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex items-baseline justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Discount ({applied?.percentOff}%)</span>
                  <span>−{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t pt-2">
                <span className="font-medium">Total</span>
                <span className="text-xl font-bold text-primary">{formatCurrency(total)}</span>
              </div>
              {discount > 0 && (
                <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  You save {formatCurrency(discount)} 🎉
                </p>
              )}
            </div>
          </div>
          <div className="rounded-2xl border bg-card p-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              We accept
            </div>
            <PaymentIcons size="md" />
          </div>
        </aside>
      </div>

      {/* Sticky mobile Continue CTA — sits above the bottom tab bar */}
      <div
        style={{ bottom: "calc(4rem + env(safe-area-inset-bottom))" }}
        className="fixed inset-x-0 z-40 border-t bg-background/95 px-3 py-2.5 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.15)] backdrop-blur-md sm:hidden"
      >
        <div className="container-page flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Total</div>
            <div className="text-lg font-bold leading-none text-primary">{formatCurrency(total)}</div>
          </div>
          <Button
            type="button"
            variant={channel === "telegram" ? "telegram" : "whatsapp"}
            size="lg"
            className="h-12 flex-1 gap-1.5 text-sm font-semibold"
            onClick={form.handleSubmit(submit)}
          >
            {channel === "telegram" ? (
              <><TelegramIcon className="h-4 w-4" /> Continue</>
            ) : (
              <><WhatsAppIcon className="h-4 w-4" /> Continue</>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
