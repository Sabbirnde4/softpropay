import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchPaymentMethodNames, fetchProductBySlug, fetchProducts } from "@/data/productsApi";
import { getProductFaqs } from "@/lib/productFaqs";
import { Button } from "@/components/ui/button";
import { RatingStars } from "@/components/shared/RatingStars";
import { ProductLogo } from "@/components/product/ProductLogo";
import { formatCurrency, generateOrderReference } from "@/lib/formatCurrency";
import { computePackagePricing, pickBestValuePackageId } from "@/lib/pricing";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { buildOrderMessage, whatsappLink, telegramLink } from "@/lib/generateOrderMessage";
import { useCart } from "@/store/cart";
import { toast } from "sonner";
import {
  ShieldCheck, Zap, Globe, Monitor, Clock, ShoppingCart, Heart, CheckCircle2, AlertTriangle,
  Minus, Plus, Flame, PackageX,
} from "lucide-react";

import { ProductCard } from "@/components/product/ProductCard";
import { ProductDetailSkeleton } from "@/components/product/ProductDetailSkeleton";
import { PackageSelector } from "@/components/product/PackageSelector";
import { ProductFAQ } from "@/components/product/ProductFAQ";
import { StickyBuyBar } from "@/components/product/StickyBuyBar";
import { InfoCell, InfoBox } from "@/components/product/ProductInfoBits";
import { trackAddToCart, trackBeginCheckout, trackViewItem } from "@/lib/analytics";
import { ShareBar } from "@/components/shared/ShareBar";
import { RouteError } from "@/components/shared/RouteError";
import { RichDescription } from "@/components/shared/RichDescription";
import { ProductDirectAnswer } from "@/components/product/ProductDirectAnswer";
import { getProductGraph, jsonLdScript, productUrl } from "@/lib/schema";
import { getProductAnswerFacts } from "@/lib/productAnswer";


export const Route = createFileRoute("/products/$slug")({
  loader: async ({ params, context }) => {
    try {
      const product = await context.queryClient.ensureQueryData({
        queryKey: ["product", params.slug],
        queryFn: () => fetchProductBySlug(params.slug),
      });
      const paymentMethods = await context.queryClient
        .ensureQueryData({ queryKey: ["payment-method-names"], queryFn: fetchPaymentMethodNames })
        .catch(() => [] as string[]);
      return { product, paymentMethods };
    } catch {
      return { product: null, paymentMethods: [] as string[] };
    }
  },
  head: ({ params, loaderData }) => {
    const p = loaderData?.product;
    const url = productUrl(params.slug);
    if (!p) {
      return {
        meta: [
          { title: "Product — SoftProPay" },
          { name: "description", content: "View product information and available packages at SoftProPay." },
          { property: "og:title", content: "Product — SoftProPay" },
          { property: "og:description", content: "View product information and available packages at SoftProPay." },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary" },
          { property: "og:url", content: url },
        ],
        links: [{ rel: "canonical", href: url }],
      };
    }
    const title = `${p.title} - SoftProPay`;
    const price = getProductAnswerFacts(p).cheapestPackage?.price ?? p.startingPrice;
    const rawDesc =
      p.shortDescription ||
      p.description ||
      `View ${p.title} packages, prices and delivery information at SoftProPay.`;
    const desc =
      rawDesc.length <= 160
        ? rawDesc
        : rawDesc.slice(0, 157).replace(/\s+\S*$/, "") + "…";
    const image = typeof p.logo === "string" && p.logo.startsWith("http") ? p.logo : undefined;

    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { name: "keywords", content: `${p.title}, ${p.brand || ""}, ${p.category || ""}, buy in Bangladesh, bKash, Nagad, Rocket, digital product` },
        // Open Graph
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "product" },
        { property: "og:url", content: url },
        { property: "og:site_name", content: "SoftProPay" },
        { property: "og:locale", content: "en_BD" },
        { property: "product:price:amount", content: String(price) },
        { property: "product:price:currency", content: p.currency || "BDT" },
        ...(image
          ? [
              { property: "og:image", content: image } as const,
              { property: "og:image:alt", content: `${p.title} logo` } as const,
              { name: "twitter:image", content: image } as const,
            ]
          : []),
        // Twitter
        { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [jsonLdScript(getProductGraph(p, desc, getProductFaqs(p, loaderData?.paymentMethods ?? [])))],
    };
  },
  component: ProductDetailPage,
  errorComponent: ({ error, reset }) => (
    <RouteError
      error={error}
      reset={reset}
      title="Couldn't load this product"
      description="The product data failed to load. Please try again or browse other products."
      boundary="product-detail"
    />
  ),
});


function ProductDetailPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const addItem = useCart((s) => s.addItem);
  const addRV = useCart((s) => s.addRecentlyViewed);
  const wishlist = useCart((s) => s.wishlist);
  const toggleWishlist = useCart((s) => s.toggleWishlist);

  const loaderData = Route.useLoaderData();
  const loaderProduct = loaderData?.product;
  const { data: paymentMethods = [] } = useQuery({
    queryKey: ["payment-method-names"],
    queryFn: fetchPaymentMethodNames,
    initialData: loaderData?.paymentMethods?.length ? loaderData.paymentMethods : undefined,
    staleTime: 5 * 60_000,
  });
  const { data: product, isLoading, isError, refetch } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => fetchProductBySlug(slug),
    initialData: loaderProduct ?? undefined,
    staleTime: 60_000,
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

  const bestValueId = useMemo(() => (product ? pickBestValuePackageId(product.packages) : null), [product]);


  const orderRef = useMemo(() => generateOrderReference(), []);

  if (isLoading) return <ProductDetailSkeleton />;
  if (isError) {
    return (
      <div className="container-page py-16 text-center">
        <div className="mx-auto max-w-md rounded-2xl border border-destructive/40 bg-destructive/5 p-6">
          <AlertTriangle className="mx-auto h-8 w-8 text-destructive" />
          <h1 className="mt-3 text-lg font-semibold">Couldn't load this product</h1>
          <p className="mt-1 text-sm text-muted-foreground">Please check your connection and try again.</p>
          <div className="mt-4 flex justify-center gap-2">
            <Button onClick={() => refetch()}>Try again</Button>
            <Link to="/products"><Button variant="outline">Browse products</Button></Link>
          </div>
        </div>
      </div>
    );
  }
  if (!product) {
    return (
      <div className="container-page py-16 text-center">
        <div className="mx-auto max-w-md rounded-2xl border bg-card p-6">
          <PackageX className="mx-auto h-8 w-8 text-muted-foreground" />
          <h1 className="mt-3 text-lg font-semibold">Product not found</h1>
          <p className="mt-1 text-sm text-muted-foreground">This product may have been removed or is no longer available.</p>
          <Link to="/products" className="mt-4 inline-block"><Button>Browse products</Button></Link>
        </div>
      </div>
    );
  }
  if (product.packages.length === 0) {
    return (
      <div className="container-page py-16 text-center">
        <div className="mx-auto max-w-md rounded-2xl border bg-card p-6">
          <AlertTriangle className="mx-auto h-8 w-8 text-warning" />
          <h1 className="mt-3 text-lg font-semibold">No packages available</h1>
          <p className="mt-1 text-sm text-muted-foreground">This product has no purchasable options yet. Please contact us for details.</p>
          <Link to="/products" className="mt-4 inline-block"><Button variant="outline">Back to products</Button></Link>
        </div>
      </div>
    );
  }

  const pkg = product.packages.find((p) => p.id === pkgId) ?? product.packages[0];
  const { savings, savingsPct } = computePackagePricing(pkg);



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
  const message = buildOrderMessage({
    items: [cartItem],
    total: pkg.price * qty,
    orderReference: orderRef,
  });

  const related = allProducts.filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug).slice(0, 4);

  return (
    <div className="pb-28 lg:pb-10">
      <div className="container-page max-w-4xl pt-6 sm:pt-9">
        <nav aria-label="Breadcrumb" className="mb-6 break-words text-xs leading-relaxed text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Home</Link> /{" "}
          <Link to="/products" className="hover:text-foreground">Products</Link> /{" "}
          <span className="text-foreground">{product.title}</span>
        </nav>

        <header className="mb-7 min-w-0">
          <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">{product.brand || product.category}</p>
          <h1 className="break-words text-3xl font-bold leading-tight sm:text-4xl">{product.title}</h1>
          <ProductDirectAnswer product={product} />
        </header>

        <div className="grid grid-cols-1 gap-7 sm:gap-9">
          <div className="relative mx-auto w-full max-w-xl overflow-hidden rounded-lg border border-border bg-muted/40 p-2">

            {product.isVerified && (
              <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-background/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-primary shadow-sm backdrop-blur">
                <ShieldCheck className="h-3 w-3" /> Verified
              </span>
            )}
            <Button
              variant="outline"
              size="icon"
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={wishlist.includes(product.id) ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={wishlist.includes(product.id)}
              title="Wishlist"
              className="absolute right-3 top-3 z-10 rounded-full bg-background/90"
            >
              <Heart className={`h-4 w-4 ${wishlist.includes(product.id) ? "fill-destructive text-destructive" : "text-muted-foreground"}`} />
            </Button>
            <div className="flex aspect-video items-center justify-center overflow-hidden text-7xl sm:text-9xl">
              <ProductLogo logo={product.logo} alt={`${product.title} product logo`} priority width={600} height={338} sizes="(max-width: 640px) calc(100vw - 48px), 560px" className="h-full w-full object-contain" />
            </div>
          </div>

          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-1.5 text-xs">
              {product.isInstantDelivery && (
                <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 font-semibold text-success">
                  <Zap className="h-3 w-3" /> Instant delivery
                </span>
              )}
            </div>
            {product.reviewCount > 0 && <div className="mt-2"><RatingStars rating={product.rating} count={product.reviewCount} /></div>}

            {/* Price & trust block — consolidated */}
            <div className="border-b border-border pb-6">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Selected package · {pkg.name}{pkg.duration ? ` · ${pkg.duration}` : ""}</p>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-3xl font-bold tabular-nums text-foreground sm:text-4xl">{formatCurrency(pkg.price)}</span>
                {savings > 0 && pkg.originalPrice && (
                  <>
                    <span className="text-sm text-muted-foreground line-through">{formatCurrency(pkg.originalPrice)}</span>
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

            </div>

            <div id="product-packages" className="scroll-mt-24">
            <PackageSelector
              packages={product.packages}
              selectedId={pkgId}
              bestValueId={bestValueId}
              onSelect={setPkgId}
            />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-y border-border py-4 text-sm sm:grid-cols-3">
              <InfoCell icon={Monitor} label="Devices" value={product.supportedDevices.join(", ")} />
              <InfoCell icon={Globe} label="Region" value={product.region} />
              <InfoCell icon={Clock} label="Delivery" value={product.deliveryTime} />
              <InfoCell icon={ShieldCheck} label="License" value={product.licenseType} />
            </div>

            <div className="mt-5">
              <div className="mb-2 text-sm font-medium text-muted-foreground">Quantity</div>
              <div className="inline-flex items-center rounded-md border">
                <Button variant="ghost" size="icon" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="h-4 w-4" /></Button>
                <span className="w-10 text-center font-semibold">{qty}</span>
                <Button variant="ghost" size="icon" aria-label="Increase quantity" onClick={() => setQty((q) => q + 1)}><Plus className="h-4 w-4" /></Button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Button variant="outline" size="lg" className="rounded-lg gap-2 col-span-2 sm:col-span-1" onClick={handleAddToCart}>
                <ShoppingCart className="h-5 w-5" /> Add to cart
              </Button>
              <Button asChild variant="whatsappOutline" className="rounded-lg"><a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="h-4 w-4" /> WhatsApp</a></Button>
              <Button asChild variant="telegramOutline" className="rounded-lg"><a href={telegramLink(message)} target="_blank" rel="noopener noreferrer"><TelegramIcon className="h-4 w-4" /> Telegram</a></Button>
            </div>


            <div className="mt-5 border-t pt-4">
              <ShareBar
                compact
                url={productUrl(product.slug)}
                title={`${product.title} — SoftProPay`}
                text={`${product.title} — ${pkg.name} at ${formatCurrency(pkg.price)}. View package and delivery details at SoftProPay.`}
              />
            </div>

            <div className="mt-8 grid gap-7 border-t border-border pt-7 sm:grid-cols-2">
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

            {/* Full description moved up into the product details column */}
            {(product.description.trim() || product.features.length > 0 || product.activationSteps.length > 0 || (product.restrictions?.length ?? 0) > 0) && <section className="mt-9 border-t border-border pt-8">
              <h2 className="text-xl font-bold">Product details</h2>
              <RichDescription text={product.description} className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground" />

              {product.features.length > 0 && <><h3 className="mt-6 text-base font-semibold">Key features</h3>
              <ul className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                {product.features.map((f) => (
                  <li key={f} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-success" />{f}</li>
                ))}
              </ul></>}

              {product.activationSteps.length > 0 && <><h3 className="mt-6 text-base font-semibold">Activation process</h3>
              <ol className="mt-3 list-inside list-decimal space-y-2 text-sm text-muted-foreground">
                {product.activationSteps.map((s) => <li key={s}>{s}</li>)}
              </ol></>}

              {product.restrictions && product.restrictions.length > 0 && (
                <div className="mt-4 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">
                  <div className="mb-1 flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4 text-warning" /> Restrictions</div>
                  <ul className="list-inside list-disc space-y-1 text-muted-foreground">
                    {product.restrictions.map((r) => <li key={r}>{r}</li>)}
                  </ul>
                </div>
              )}
            </section>}
          </div>
        </div>

        {/* FAQ & policies now sit directly under the product grid */}
        <div className="mt-8 space-y-7">
          <div>
            <ProductFAQ faqs={getProductFaqs(product, paymentMethods)} />
          </div>

          {(product.refundPolicy.trim() || product.replacementPolicy.trim() || product.requirements.length > 0) && <aside className="grid gap-7 border-t border-border pt-7 sm:grid-cols-2">
            {product.refundPolicy.trim() && <section>
              <h2 className="text-base font-semibold">Refund policy</h2>
              <p className="mt-1 text-sm text-muted-foreground">{product.refundPolicy}</p>
            </section>}
            {product.replacementPolicy.trim() && <section>
              <h2 className="text-base font-semibold">Replacement policy</h2>
              <p className="mt-1 text-sm text-muted-foreground">{product.replacementPolicy}</p>
            </section>}
            {product.requirements.length > 0 && <section>
              <h2 className="text-base font-semibold">Requirements</h2>
              <ul className="mt-1 list-inside list-disc space-y-1 text-sm text-muted-foreground">
                {product.requirements.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </section>}
          </aside>}
        </div>

      </div>

        {/* Recommendations use the catalog width, not the narrow detail column. */}
        {related.length > 0 && (
          <section aria-labelledby="related-products-heading" className="container-page mt-12">
            <h2 id="related-products-heading" className="mb-6 text-xl font-bold sm:text-2xl">Related products</h2>
            <div className="product-grid">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      <StickyBuyBar pkg={pkg} qty={qty} message={message} />
    </div>
  );
}

