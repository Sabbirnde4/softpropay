import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart, cartTotal } from "@/store/cart";
import { ProductLogo } from "@/components/product/ProductLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency, generateOrderReference } from "@/lib/formatCurrency";
import { buildOrderMessage, whatsappLink, telegramLink } from "@/lib/generateOrderMessage";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { Trash2, ShoppingBag, AlertTriangle, Minus, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { trackBeginCheckout } from "@/lib/analytics";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart — SoftProPay" }, { name: "description", content: "Review your cart before ordering on WhatsApp or Telegram." }, { name: "robots", content: "noindex, nofollow" }] }),
  component: CartPage,
});

function CartPage() {
  const items = useCart((s) => s.items);
  const removeItem = useCart((s) => s.removeItem);
  const updateQty = useCart((s) => s.updateQuantity);
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);

  const subtotal = cartTotal(items);
  const total = Math.max(0, subtotal - discount);
  const orderRef = useMemo(() => generateOrderReference(), []);
  const message = buildOrderMessage({ items, total, orderReference: orderRef });

  if (items.length === 0) {
    return (
      <div className="container-page py-16 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent"><ShoppingBag className="h-8 w-8 text-muted-foreground" /></div>
        <h1 className="mt-4 text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-1 text-sm text-muted-foreground">Add products to see them here.</p>
        <Link to="/products"><Button className="mt-6">Browse products</Button></Link>
      </div>
    );
  }

  return (
    <div className="container-page py-8 pb-20 sm:pb-8">
      <h1 className="mb-6 text-xl font-bold sm:text-2xl md:text-3xl">Your cart</h1>
      <div className="mb-4 flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
        <p>Please verify product duration, device support and region requirements before submitting your order.</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {items.map((it) => (
            <div key={it.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl border bg-card p-3 sm:p-4">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-accent text-3xl sm:h-20 sm:w-20 [&_img]:h-10 [&_img]:w-10 sm:[&_img]:h-14 sm:[&_img]:w-14"><ProductLogo logo={it.logo} alt={it.title} /></div>
              <div className="min-w-0">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                  <div className="min-w-0">
                    <div className="text-xs text-muted-foreground">{it.brand}</div>
                    <div className="truncate text-sm font-semibold sm:text-base">{it.title}</div>
                    <div className="truncate text-xs text-muted-foreground">{it.packageName} · {it.duration}</div>
                  </div>
                  <Button variant="ghost" size="icon" className="shrink-0" onClick={() => { removeItem(it.id); toast.success("Removed from cart"); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-md border">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQty(it.id, it.quantity - 1)}><Minus className="h-3.5 w-3.5" /></Button>
                    <span className="w-8 text-center text-sm font-semibold">{it.quantity}</span>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQty(it.id, it.quantity + 1)}><Plus className="h-3.5 w-3.5" /></Button>
                  </div>
                  <div className="text-sm font-bold text-primary">{formatCurrency(it.price * it.quantity)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border bg-card p-5">
            <div className="mb-3 text-sm font-semibold">Coupon</div>
            <div className="flex gap-2">
              <Input placeholder="Enter code" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
              <Button variant="outline" onClick={() => { if (coupon.trim().toUpperCase() === "DGS10") { setDiscount(Math.round(subtotal * 0.1)); toast.success("10% coupon applied"); } else { setDiscount(0); toast.error("Invalid coupon"); } }}>Apply</Button>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-5">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
              {discount > 0 && <div className="flex justify-between text-success"><span>Discount</span><span>-{formatCurrency(discount)}</span></div>}
              <div className="mt-2 flex items-baseline justify-between border-t pt-2"><span className="font-semibold">Total</span><span className="text-xl font-bold text-primary">{formatCurrency(total)}</span></div>
            </div>
            <div className="mt-4 grid gap-2">
              <Link to="/order" onClick={() => trackBeginCheckout(items.map((i) => ({ id: i.id, name: i.title, price: i.price, quantity: i.quantity, brand: i.brand })))}>
                <Button className="w-full" size="lg">Proceed to order summary</Button>
              </Link>
              <a href={whatsappLink(message)} target="_blank" rel="noreferrer" onClick={() => trackBeginCheckout(items.map((i) => ({ id: i.id, name: i.title, price: i.price, quantity: i.quantity, brand: i.brand })))}>
                <Button variant="whatsapp" size="lg" className="w-full gap-2"><WhatsAppIcon className="h-5 w-5" /> Order via WhatsApp</Button>
              </a>
              <a href={telegramLink(message)} target="_blank" rel="noreferrer" onClick={() => trackBeginCheckout(items.map((i) => ({ id: i.id, name: i.title, price: i.price, quantity: i.quantity, brand: i.brand })))}>
                <Button variant="telegram" size="lg" className="w-full gap-2"><TelegramIcon className="h-5 w-5" /> Order via Telegram</Button>
              </a>
              <Link to="/products"><Button variant="outline" className="w-full">Continue shopping</Button></Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
