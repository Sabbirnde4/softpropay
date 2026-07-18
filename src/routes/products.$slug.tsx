import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchProductBySlug, fetchProducts } from "@/data/productsApi";
import { Button } from "@/components/ui/button";
import { RatingStars } from "@/components/shared/RatingStars";
import { ProductLogo } from "@/components/product/ProductLogo";
import { formatCurrency, generateOrderReference } from "@/lib/formatCurrency";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { buildOrderMessage, whatsappLink, telegramLink } from "@/lib/generateOrderMessage";
import { useCart } from "@/store/cart";
import { toast } from "sonner";
import {
  ShieldCheck, Zap, Globe, Monitor, Clock, ShoppingCart, Heart, CheckCircle2, AlertTriangle,
  Minus, Plus, Flame, Sparkles, HelpCircle,
} from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ProductCard } from "@/components/product/ProductCard";
import { trackAddToCart, trackBeginCheckout, trackViewItem } from "@/lib/analytics";
import { ShareBar } from "@/components/shared/ShareBar";

export const Route = createFileRoute("/products/$slug")({
  head: () => ({
    meta: [{ title: "Product — DigitalStore BD" }],
  }),
  component: ProductDetailPage,
});


function ProductDetailPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const addItem = useCart((s) => s.addItem);
  const addRV = useCart((s) => s.addRecentlyViewed);
  const wishlist = useCart((s) => s.wishlist);
  const toggleWishlist = useCart((s) => s.toggleWishlist);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => fetchProductBySlug(slug),
  });
  const { data: allProducts = [] } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });

  const [pkgId, setPkgId] = useState<string | undefined>(undefined);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product && !pkgId) setPkgId(product.packages[0]?.id);
  }, [product, pkgId]);

  useEffect(() => { if (product) addRV(product.id); }, [product, addRV]);

  // Fire GA4/Pixel view_item once per product view
  useEffect(() => {
    if (!product) return;
    const p = product.packages[0];
    trackViewItem({
      id: product.id,
      name: product.title,
      price: p?.price ?? 0,
      brand: product.brand,
      category: product.categorySlug,
    });
  }, [product]);

  // Best-value package = biggest discount %; fallback to the last (usually longest) package
  const bestValueId = useMemo(() => {
    if (!product || product.packages.length < 2) return null;
    let bestId = product.packages[product.packages.length - 1].id;
    let bestPct = -1;
    for (const p of product.packages) {
      const pct = p.originalPrice ? (p.originalPrice - p.price) / p.originalPrice : 0;
      if (pct > bestPct) { bestPct = pct; bestId = p.id; }
    }
    return bestId;
  }, [product]);

  const orderRef = useMemo(() => generateOrderReference(), []);

  if (isLoading) return <div className="container-page py-20 text-center text-muted-foreground">Loading…</div>;
  if (!product) return <div className="container-page py-20 text-center"><h1 className="text-xl font-semibold">Product not found</h1><Link to="/products" className="mt-4 inline-block text-primary hover:underline">Back to products</Link></div>;

  const pkg = product.packages.find((p) => p.id === pkgId) ?? product.packages[0];
  const savings = pkg.originalPrice ? pkg.originalPrice - pkg.price : 0;
  const savingsPct = pkg.originalPrice ? Math.round((savings / pkg.originalPrice) * 100) : 0;


  const cartItem = {
    id: `${product.id}-${pkg.id}`,
    productId: product.id,
    productSlug: product.slug,
    title: product.title,
    brand: product.brand,
    logo: product.logo,
    packageId: pkg.id,
    packageName: pkg.name,
    duration: pkg.duration,
    quantity: qty,
    price: pkg.price,
  };

  const analyticsItem = {
    id: cartItem.id,
    name: `${product.title} — ${pkg.name}`,
    price: pkg.price,
    quantity: qty,
    brand: product.brand,
    category: product.categorySlug,
  };
  const handleAddToCart = () => {
    addItem(cartItem);
    trackAddToCart(analyticsItem);
    toast.success("Added to cart");
  };
  const handleBuyNow = () => {
    addItem(cartItem);
    trackAddToCart(analyticsItem);
    trackBeginCheckout([analyticsItem]);
    navigate({ to: "/order" });
  };

  const message = buildOrderMessage({
    items: [cartItem],
    total: pkg.price * qty,
    orderReference: orderRef,
  });

  const related = allProducts.filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug).slice(0, 4);

  return (
    <div className="pb-28 lg:pb-10">
      <div className="container-page pt-6">
        <nav className="mb-4 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Home</Link> /{" "}
          <Link to="/products" className="hover:text-foreground">Products</Link> /{" "}
          <span className="text-foreground">{product.title}</span>
        </nav>

        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-accent to-muted p-6 sm:p-10">
            {product.isVerified && (
              <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-background/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-primary shadow-sm backdrop-blur">
                <ShieldCheck className="h-3 w-3" /> Verified
              </span>
            )}
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Wishlist"
              className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-background/90 shadow-sm backdrop-blur transition hover:bg-background"
            >
              <Heart className={`h-4 w-4 ${wishlist.includes(product.id) ? "fill-destructive text-destructive" : "text-muted-foreground"}`} />
            </button>
            <div className="grid aspect-[5/4] place-items-center text-7xl sm:aspect-square sm:text-9xl [&_img]:max-h-full [&_img]:max-w-full [&_img]:h-auto [&_img]:w-auto [&_img]:object-contain">
              <ProductLogo logo={product.logo} alt={product.title} />
            </div>

          </div>

          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-semibold uppercase tracking-wide text-muted-foreground">{product.brand}</span>
              {product.isInstantDelivery && (
                <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 font-semibold text-success">
                  <Zap className="h-3 w-3" /> Instant delivery
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold leading-tight sm:text-2xl md:text-3xl">{product.title}</h1>
            <div className="mt-2"><RatingStars rating={product.rating} count={product.reviewCount} /></div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{product.shortDescription}</p>

            {/* Price & trust block — consolidated */}
            <div className="mt-4 rounded-2xl border bg-gradient-to-br from-primary/5 to-transparent p-4">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-3xl font-bold text-primary sm:text-4xl">{formatCurrency(pkg.price)}</span>
                {pkg.originalPrice && (
                  <>
                    <span className="text-sm text-muted-foreground line-through">{formatCurrency(pkg.originalPrice)}</span>
                    <span className="rounded-md bg-destructive/10 px-2 py-0.5 text-xs font-bold text-destructive">
                      -{savingsPct}%
                    </span>
                  </>
                )}
              </div>
              {savings > 0 && (
                <div className="mt-1 text-xs font-semibold text-success">
                  You save {formatCurrency(savings)} ({savingsPct}% off)
                </div>
              )}

              {product.availability === "limited" && (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-warning/40 bg-warning/10 px-3 py-1 text-xs font-semibold text-warning">
                  <Flame className="h-3.5 w-3.5" /> Limited stock — only a few left
                </div>
              )}
              {product.availability === "out_of_stock" && (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-destructive/40 bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive">
                  <AlertTriangle className="h-3.5 w-3.5" /> Out of stock — contact us for restock
                </div>
              )}

              <div className="mt-3 flex items-center gap-2 rounded-lg border border-success/30 bg-success/5 px-3 py-2 text-xs font-medium text-success">
                <Zap className="h-4 w-4 shrink-0" />
                <span>Delivered within 10 minutes on WhatsApp or Email</span>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Choose your package</div>
                {product.packages.length > 1 && (
                  <div className="text-[10px] font-medium text-muted-foreground">{product.packages.length} options</div>
                )}
              </div>
              <div className="space-y-2.5">
                {product.packages.map((p) => {
                  const isBest = p.id === bestValueId;
                  const isSelected = pkgId === p.id;
                  const pct = p.originalPrice ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPkgId(p.id)}
                      aria-pressed={isSelected}
                      className={`relative flex w-full items-center gap-3 rounded-xl border-2 p-3.5 text-left transition ${
                        isSelected
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition ${
                          isSelected ? "border-primary bg-primary" : "border-muted-foreground/40"
                        }`}
                      >
                        {isSelected && <span className="h-2 w-2 rounded-full bg-primary-foreground" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold">{p.name}</span>
                          {isBest && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-primary-foreground">
                              <Sparkles className="h-2.5 w-2.5" /> Best value
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs text-muted-foreground">{p.duration}</div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-sm font-bold text-primary">{formatCurrency(p.price)}</div>
                        {p.originalPrice && (
                          <div className="text-[10px] leading-tight">
                            <span className="text-muted-foreground line-through">{formatCurrency(p.originalPrice)}</span>
                            {pct > 0 && <span className="ml-1 font-bold text-success">-{pct}%</span>}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>


            <div className="mt-5 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              <InfoCell icon={Monitor} label="Devices" value={product.supportedDevices.join(", ")} />
              <InfoCell icon={Globe} label="Region" value={product.region} />
              <InfoCell icon={Clock} label="Delivery" value={product.deliveryTime} />
              <InfoCell icon={ShieldCheck} label="License" value={product.licenseType} />
            </div>


            <div className="mt-5">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Quantity</div>
              <div className="inline-flex items-center rounded-md border">
                <Button variant="ghost" size="icon" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="h-4 w-4" /></Button>
                <span className="w-10 text-center font-semibold">{qty}</span>
                <Button variant="ghost" size="icon" onClick={() => setQty((q) => q + 1)}><Plus className="h-4 w-4" /></Button>
              </div>
            </div>

            <div className="mt-6 hidden gap-2 lg:flex lg:flex-wrap">
              <Button size="lg" className="gap-2 font-semibold" onClick={handleBuyNow}>
                <Zap className="h-5 w-5" /> Buy Now
              </Button>
              <Button variant="outline" size="lg" className="gap-2" onClick={handleAddToCart}>
                <ShoppingCart className="h-5 w-5" /> Add to cart
              </Button>
              <a href={whatsappLink(message)} target="_blank" rel="noreferrer">
                <Button variant="whatsapp" size="lg" className="gap-2"><WhatsAppIcon className="h-5 w-5" /> WhatsApp</Button>
              </a>
              <a href={telegramLink(message)} target="_blank" rel="noreferrer">
                <Button variant="telegram" size="lg" className="gap-2"><TelegramIcon className="h-5 w-5" /> Telegram</Button>
              </a>
            </div>


            <div className="mt-5 border-t pt-4">
              <ShareBar
                url={typeof window !== "undefined" ? window.location.href : `https://digitalstorebd.lovable.app/products/${product.slug}`}
                title={`${product.title} — DigitalStore BD`}
                text={`${product.title} at ${formatCurrency(pkg?.price ?? 0)} — delivered on WhatsApp in minutes.`}
              />
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <InfoBox title="What you will receive" items={[
                "Selected subscription or license",
                "Activation or setup instructions",
                "WhatsApp or Telegram delivery support",
                "Payment confirmation",
                "Replacement support where applicable",
              ]} />
              <InfoBox title="Before ordering" items={[
                "Check the selected duration",
                "Check supported device",
                "Check region restrictions",
                "Confirm your contact number",
                "Confirm the delivery method",
                "Read the refund and replacement terms",
              ]} tone="warning" />
            </div>
          </div>
        </div>

        {/* Details tabs */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <section className="rounded-2xl border bg-card p-6">
              <h2 className="text-lg font-bold">Description</h2>
              <p className="mt-2 text-sm text-muted-foreground">{product.description}</p>
              <h3 className="mt-5 text-sm font-semibold">Key features</h3>
              <ul className="mt-2 grid gap-1.5 text-sm sm:grid-cols-2">
                {product.features.map((f) => (
                  <li key={f} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-success" />{f}</li>
                ))}
              </ul>
              <h3 className="mt-5 text-sm font-semibold">Activation process</h3>
              <ol className="mt-2 list-inside list-decimal space-y-1 text-sm text-muted-foreground">
                {product.activationSteps.map((s) => <li key={s}>{s}</li>)}
              </ol>
              {product.restrictions && (
                <div className="mt-5 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">
                  <div className="mb-1 flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4 text-warning" /> Restrictions</div>
                  <ul className="list-inside list-disc space-y-1 text-muted-foreground">
                    {product.restrictions.map((r) => <li key={r}>{r}</li>)}
                  </ul>
                </div>
              )}
            </section>

            {/* Inline FAQ — answers common hesitations before they hit WhatsApp */}
            <section className="mt-6 rounded-2xl border bg-card p-6">
              <div className="mb-3 flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-bold">Frequently asked questions</h2>
              </div>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="faq-delivery">
                  <AccordionTrigger className="text-left text-sm font-semibold">
                    How fast is delivery?
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">
                    Most orders are delivered within 5–10 minutes to your WhatsApp or email after payment
                    confirmation. During off-hours (2 AM–8 AM BDT) it may take up to 30 minutes.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="faq-original">
                  <AccordionTrigger className="text-left text-sm font-semibold">
                    Is this original / genuine?
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">
                    Yes. {product.title} is 100% original, sourced through authorized channels. You get full
                    access to features, updates, and support just like buying directly from the provider.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="faq-stops">
                  <AccordionTrigger className="text-left text-sm font-semibold">
                    What if it stops working?
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">
                    We provide free replacement within the warranty period covered by our replacement policy.
                    Just message us on WhatsApp with your order reference and we&apos;ll fix it — usually
                    within minutes.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="faq-payment">
                  <AccordionTrigger className="text-left text-sm font-semibold">
                    Which payment methods do you accept?
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">
                    bKash, Nagad, Rocket, and bank transfer. Card payments are available on request. You
                    only pay after confirming the order on WhatsApp or Telegram.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="faq-account">
                  <AccordionTrigger className="text-left text-sm font-semibold">
                    Do I need to create an account?
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">
                    No. Checkout is guest-friendly — just your name and WhatsApp number are enough to place
                    an order.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </section>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border bg-card p-5">
              <h3 className="text-sm font-semibold">Refund policy</h3>
              <p className="mt-1 text-sm text-muted-foreground">{product.refundPolicy}</p>
            </div>
            <div className="rounded-2xl border bg-card p-5">
              <h3 className="text-sm font-semibold">Replacement policy</h3>
              <p className="mt-1 text-sm text-muted-foreground">{product.replacementPolicy}</p>
            </div>
            <div className="rounded-2xl border bg-card p-5">
              <h3 className="text-sm font-semibold">Requirements</h3>
              <ul className="mt-1 list-inside list-disc space-y-1 text-sm text-muted-foreground">
                {product.requirements.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>
          </aside>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-12">
            <div className="mb-4 flex items-end justify-between gap-3">
              <h2 className="text-xl font-bold">Related products</h2>
              <span className="hidden text-xs text-muted-foreground sm:inline">Swipe →</span>
            </div>

            {/* Mobile / tablet: horizontal snap rail */}
            <div className="lg:hidden -mx-4 sm:-mx-6">
              <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {related.map((p) => (
                  <div
                    key={p.id}
                    className="w-[78%] shrink-0 snap-start sm:w-[46%]"
                  >
                    <ProductCard product={p} />
                  </div>
                ))}
                <div aria-hidden className="w-1 shrink-0" />
              </div>
            </div>

            {/* Desktop: grid */}
            <div className="hidden gap-4 lg:grid lg:grid-cols-3 xl:grid-cols-4">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </div>

      {/* Sticky mobile buy bar */}
      <div
        style={{ paddingBottom: "calc(0.625rem + env(safe-area-inset-bottom))" }}
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 px-3 pt-2.5 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.15)] backdrop-blur-md sm:hidden"
      >
        <div className="container-page flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold leading-none text-primary">{formatCurrency(pkg.price * qty)}</span>
              {pkg.originalPrice && (
                <span className="text-[11px] leading-none text-muted-foreground line-through">
                  {formatCurrency(pkg.originalPrice * qty)}
                </span>
              )}
            </div>
            <div className="mt-0.5 truncate text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              {pkg.name} · {pkg.duration}
            </div>
          </div>
          <a href={whatsappLink(message)} target="_blank" rel="noreferrer" aria-label="Order on WhatsApp">
            <Button size="lg" variant="whatsapp" className="h-11 shrink-0 px-3">
              <WhatsAppIcon className="h-5 w-5" />
            </Button>
          </a>
          <Button
            size="lg"
            variant="outline"
            className="h-11 shrink-0 px-3"
            onClick={handleAddToCart}
            aria-label="Add to cart"
          >
            <ShoppingCart className="h-5 w-5" />
          </Button>
          <Button
            size="lg"
            className="h-11 shrink-0 gap-1.5 px-4 font-semibold"
            onClick={handleBuyNow}
          >
            <Zap className="h-4 w-4" /> Buy
          </Button>
        </div>
      </div>

    </div>
  );
}

function InfoCell({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <div className="mt-1 text-xs font-medium">{value}</div>
    </div>
  );
}

function InfoBox({ title, items, tone = "default" }: { title: string; items: string[]; tone?: "default" | "warning" }) {
  return (
    <div className={`rounded-xl border p-4 ${tone === "warning" ? "border-warning/40 bg-warning/5" : "bg-accent/40"}`}>
      <div className="mb-2 text-sm font-semibold">{title}</div>
      <ul className="space-y-1 text-sm text-muted-foreground">
        {items.map((i) => <li key={i} className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{i}</li>)}
      </ul>
    </div>
  );
}
