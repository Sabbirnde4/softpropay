import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCart, cartTotal } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { formatCurrency, generateOrderReference } from "@/lib/formatCurrency";
import { buildOrderMessage, whatsappLink, telegramLink } from "@/lib/generateOrderMessage";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { ProductLogo } from "@/components/product/ProductLogo";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMemo } from "react";

const schema = z.object({
  fullName: z.string().min(2, "Please enter your name"),
  phone: z.string().min(6, "Please enter your phone number"),
  email: z.string().email("Enter a valid email"),
  preferredContact: z.enum(["whatsapp", "telegram"]),
  deliveryMethod: z.enum(["whatsapp", "telegram", "email"]),
  note: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export const Route = createFileRoute("/order")({
  head: () => ({ meta: [{ title: "Order Summary — DigitalStore BD" }, { name: "description", content: "Review your order before sending on WhatsApp or Telegram." }] }),
  component: OrderPage,
});

function OrderPage() {
  const items = useCart((s) => s.items);
  const subtotal = cartTotal(items);
  const orderRef = useMemo(() => generateOrderReference(), []);
  const navigate = useNavigate();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { preferredContact: "whatsapp", deliveryMethod: "whatsapp" },
  });

  if (items.length === 0) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="text-2xl font-bold">No items to order</h1>
        <Link to="/products"><Button className="mt-4">Browse products</Button></Link>
      </div>
    );
  }

  const submit = (data: FormData, channel: "whatsapp" | "telegram") => {
    const message = buildOrderMessage({
      items,
      total: subtotal,
      orderReference: orderRef,
      customer: data,
      deliveryMethod: data.deliveryMethod,
    });
    const url = channel === "whatsapp" ? whatsappLink(message) : telegramLink(message);
    if (typeof window !== "undefined") {
      sessionStorage.setItem(
        "dgs-last-order",
        JSON.stringify({ orderRef, total: subtotal, items, customer: data, channel }),
      );
      window.open(url, "_blank");
    }
    navigate({ to: "/payment", search: { ref: orderRef, amount: subtotal } });
  };

  return (
    <div className="container-page py-8">
      <h1 className="mb-2 text-xl font-bold sm:text-2xl md:text-3xl">Order summary</h1>
      <p className="mb-6 text-sm text-muted-foreground">Review your order and send it to us on WhatsApp or Telegram.</p>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <form className="rounded-2xl border bg-card p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Your information</h2>
          <p className="text-xs text-muted-foreground">We include this in your order message.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" autoComplete="name" {...form.register("fullName")} />
            </div>
            <div>
              <label htmlFor="phone" className="mb-1 block text-sm font-medium">Phone</label>
              <Input id="phone" type="tel" autoComplete="tel" inputMode="numeric" placeholder="017XXXXXXXX" {...form.register("phone")} />
            </div>
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium">Email (optional)</label>
              <Input id="email" type="email" autoComplete="email" inputMode="email" {...form.register("email")} />
              {form.formState.errors.fullName && <p className="mt-1 text-xs text-destructive">{form.formState.errors.fullName.message}</p>}
            </div>
            <div>
              <Label htmlFor="phone">Mobile number</Label>
              <Input id="phone" placeholder="017XXXXXXXX" {...form.register("phone")} />
              {form.formState.errors.phone && <p className="mt-1 text-xs text-destructive">{form.formState.errors.phone.message}</p>}
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...form.register("email")} />
              {form.formState.errors.email && <p className="mt-1 text-xs text-destructive">{form.formState.errors.email.message}</p>}
            </div>
            <div>
              <Label>Preferred contact</Label>
              <RadioGroup className="mt-2 grid grid-cols-2 gap-2" defaultValue="whatsapp" onValueChange={(v) => form.setValue("preferredContact", v as any)}>
                <label className="flex items-center gap-2 rounded-md border p-2 text-sm">
                  <RadioGroupItem value="whatsapp" /> WhatsApp
                </label>
                <label className="flex items-center gap-2 rounded-md border p-2 text-sm">
                  <RadioGroupItem value="telegram" /> Telegram
                </label>
              </RadioGroup>
            </div>
            <div>
              <Label>Delivery method</Label>
              <RadioGroup className="mt-2 grid grid-cols-3 gap-2" defaultValue="whatsapp" onValueChange={(v) => form.setValue("deliveryMethod", v as any)}>
                <label className="flex items-center gap-2 rounded-md border p-2 text-sm"><RadioGroupItem value="whatsapp" /> WA</label>
                <label className="flex items-center gap-2 rounded-md border p-2 text-sm"><RadioGroupItem value="telegram" /> TG</label>
                <label className="flex items-center gap-2 rounded-md border p-2 text-sm"><RadioGroupItem value="email" /> Email</label>
              </RadioGroup>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="note">Optional note</Label>
              <Textarea id="note" rows={3} {...form.register("note")} placeholder="Anything we should know?" />
            </div>
          </div>

          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <Button type="button" variant="whatsapp" size="lg" className="gap-2" onClick={form.handleSubmit((d) => submit(d, "whatsapp"))}>
              <WhatsAppIcon className="h-5 w-5" /> Continue with WhatsApp
            </Button>
            <Button type="button" variant="telegram" size="lg" className="gap-2" onClick={form.handleSubmit((d) => submit(d, "telegram"))}>
              <TelegramIcon className="h-5 w-5" /> Continue with Telegram
            </Button>
          </div>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border bg-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm font-semibold">Order #{orderRef}</div>
              <Link to="/cart" className="text-xs text-primary hover:underline">Edit</Link>
            </div>
            <div className="space-y-3">
              {items.map((it) => (
                <div key={it.id} className="flex gap-3">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-accent text-2xl [&_img]:h-8 [&_img]:w-8"><ProductLogo logo={it.logo} alt={it.title} /></div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{it.title}</div>
                    <div className="text-xs text-muted-foreground">{it.packageName} × {it.quantity}</div>
                  </div>
                  <div className="text-sm font-semibold">{formatCurrency(it.price * it.quantity)}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t pt-3 text-sm">
              <div className="flex items-baseline justify-between"><span>Total</span><span className="text-xl font-bold text-primary">{formatCurrency(subtotal)}</span></div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
