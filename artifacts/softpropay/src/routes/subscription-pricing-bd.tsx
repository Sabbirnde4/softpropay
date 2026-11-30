import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { fetchProducts } from "@/data/productsApi";
import { Button } from "@/components/ui/button";
import { RouteError } from "@/components/shared/RouteError";
import { SubscriptionPriceList } from "@/components/product/SubscriptionPriceList";
import { PricingGuideAssistant } from "@/components/product/PricingGuideAssistant";
import { formatCurrency } from "@/lib/formatCurrency";
import { canonicalUrl, jsonLdScript } from "@/lib/schema";
import { getLowestAvailableSubscription, getPricingGuideGraph, getSubscriptionPrices, PRICING_GUIDE_PATH } from "@/lib/subscriptionPricing";

const productsQuery = queryOptions({ queryKey: ["products"], queryFn: fetchProducts, staleTime: 60_000 });
const title = "Subscription Pricing Guide in Bangladesh | SoftProPay";
const description = "Compare current SoftProPay subscription package prices in BDT, listed durations and availability, with payment guidance and links to product details.";

export const Route = createFileRoute("/subscription-pricing-bd")({
  loader: async ({ context }) => ({ products: await context.queryClient.ensureQueryData(productsQuery) }),
  head: ({ loaderData }) => ({
    meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { property: "og:url", content: canonicalUrl(PRICING_GUIDE_PATH) },
      { name: "twitter:card", content: "summary" }, { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: canonicalUrl(PRICING_GUIDE_PATH) }],
    scripts: [jsonLdScript(getPricingGuideGraph(getSubscriptionPrices(loaderData?.products ?? []), title, description))],
  }),
  component: SubscriptionPricingGuide,
  errorComponent: ({ error, reset }) => <RouteError error={error} reset={reset} title="Couldn't load subscription prices" description="Please try again to get the current catalog prices." boundary="subscription-pricing-guide" />,
});

function SubscriptionPricingGuide() {
  const initial = Route.useLoaderData();
  const { data: products } = useSuspenseQuery({ ...productsQuery, initialData: initial.products });
  const entries = getSubscriptionPrices(products);
  const lowest = getLowestAvailableSubscription(entries);

  return (
    <div className="container-page max-w-6xl py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted-foreground"><Link to="/" className="hover:text-foreground">Home</Link><span className="mx-2">/</span><span>Subscription pricing</span></nav>
      <header className="max-w-3xl">
        <p className="mb-3 text-xs font-semibold uppercase text-primary">SoftProPay · Bangladesh</p>
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Subscription Pricing Guide (BD)</h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">AI tools, streaming, learning and software subscriptions—priced in Bangladeshi taka.</p>
        <section aria-labelledby="pricing-answer" className="mt-6 border-l-2 border-primary bg-accent/40 px-4 py-4">
          <h2 id="pricing-answer" className="text-base font-semibold">How much do subscriptions cost in Bangladesh?</h2>
          <p className="mt-2 text-sm leading-relaxed">
            Prices depend on the product, access type and duration.
            {lowest ? <> SoftProPay’s currently available subscription listings start at <strong>{formatCurrency(lowest.package.price)}</strong> for <Link to="/products/$slug" params={{ slug: lowest.product.slug }} className="font-medium text-primary underline underline-offset-4">{lowest.product.title}</Link> ({lowest.package.name}).</> : " No available subscription prices are currently listed."}
            {" "}The prices below are total package prices, not monthly equivalents or official provider prices.
          </p>
        </section>
      </header>

      <PricingGuideAssistant />

      <section id="current-prices" aria-labelledby="current-prices-heading" className="mt-10 scroll-mt-24">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div><h2 id="current-prices-heading" className="text-xl font-bold sm:text-2xl">Current subscription prices in BDT</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">Source: SoftProPay’s active product catalog. Prices and availability may change; confirm the selected package before paying.</p></div>
          <Button asChild variant="link" className="px-0"><Link to="/products">All products <ArrowRight className="h-4 w-4" /></Link></Button>
        </div>
        <SubscriptionPriceList entries={entries} />
      </section>

      <div className="mt-12 grid gap-x-12 gap-y-10 border-t pt-10 lg:grid-cols-2">
        <section aria-labelledby="compare-heading">
          <h2 id="compare-heading" className="text-xl font-bold">Why do prices differ for the same subscription?</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">A product name alone does not describe the full offer. Compare the package duration, access or license type, device support and region restrictions on the product page. A lower price does not mean two packages have identical terms.</p>
          <h3 className="mt-5 text-base font-semibold">Is the lowest price a monthly price?</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Not necessarily. “Starting package” is the lowest-priced package listed for that product. A one-month, annual or credit-based offer is not interchangeable. Where no duration is specified, confirm it with support before ordering.</p>
        </section>
        <section aria-labelledby="payment-heading">
          <h2 id="payment-heading" className="text-xl font-bold">How can I pay in Bangladesh?</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Choose a package on its product page, select Buy Now and complete checkout. Continue to the Send Money payment page, then send your transaction details and payment proof through WhatsApp or Telegram. Payment is verified before delivery.</p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Use bKash, Nagad or Rocket Send Money as instructed on the payment page—not Cash Out.</p>
          <Button asChild variant="link" className="mt-2 px-0"><Link to="/payment-guide">Read the payment guide <ArrowRight className="h-4 w-4" /></Link></Button>
        </section>
        <section aria-labelledby="delivery-heading">
          <h2 id="delivery-heading" className="text-xl font-bold">How quickly will I receive my subscription?</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Delivery time depends on the product and payment verification. Check the delivery time on the product page; delays may occur outside business hours. Refund and replacement terms also vary by product, so read them before activation.</p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm"><Link to="/legal/$page" params={{ page: "delivery" }} className="text-primary underline underline-offset-4">Delivery policy</Link><Link to="/legal/$page" params={{ page: "refund" }} className="text-primary underline underline-offset-4">Refund policy</Link></div>
        </section>
        <section aria-labelledby="checklist-heading">
          <h2 id="checklist-heading" className="text-xl font-bold">What should I check before buying?</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            {["The exact package, total price and subscription duration", "Access or license type, supported devices and region", "Delivery time and any activation requirements", "Product-specific refund and replacement terms"].map((item) => <li key={item} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>{item}</span></li>)}
          </ul>
          <Button asChild variant="link" className="mt-3 px-0"><Link to="/support">Ask about a package <ArrowRight className="h-4 w-4" /></Link></Button>
        </section>
      </div>
    </div>
  );
}