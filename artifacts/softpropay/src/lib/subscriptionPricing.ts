import type { Product, ProductPackage } from "@/types";
import { getProductAnswerFacts } from "@/lib/productAnswer";
import { canonicalUrl, ENTITY_IDS, getPageGraph, productUrl } from "@/lib/schema";

const TERM_PATTERN = /\b\d+\s*(?:months?|moths?|years?|days?|weeks?)\b|\b(?:annual|monthly|yearly)\b|\b\d+M\b/i;
export const PRICING_GUIDE_PATH = "/subscription-pricing-bd";

export interface SubscriptionPriceEntry {
  product: Product;
  package: ProductPackage;
  term: string;
}

function listedTerm(product: Product, pkg: ProductPackage) {
  // The product API's synthetic Standard package puts delivery_time in duration.
  // Never present that fallback as a subscription term.
  if (pkg.id !== `${product.id}-default` && TERM_PATTERN.test(pkg.duration)) return pkg.duration;
  return product.title.match(TERM_PATTERN)?.[0] ?? "Check product details";
}

export function getSubscriptionPrices(products: Product[]): SubscriptionPriceEntry[] {
  return products.flatMap((product) => {
    if ((product.currency || "BDT") !== "BDT") return [];
    const text = `${product.title} ${product.shortDescription}`;
    if (/\b(?:retail key|license key|single file|lifetime|perpetual|icloud mail)\b/i.test(text)) return [];
    const pkg = getProductAnswerFacts(product).cheapestPackage;
    if (!pkg) return [];
    const realPackageTerm = pkg.id !== `${product.id}-default` && TERM_PATTERN.test(pkg.duration);
    const hasTerm = TERM_PATTERN.test(product.title) || realPackageTerm;
    if (/\b(?:credits?|prox(?:y|ies))\b/i.test(product.title) && !hasTerm) return [];
    const subscriptionCategory = ["ai-subscriptions", "streaming", "learning"].includes(product.categorySlug);
    if (!subscriptionCategory && !hasTerm && !/\bsubscription\b/i.test(text)) return [];
    return [{ product, package: pkg, term: listedTerm(product, pkg) }];
  }).sort((a, b) => a.product.title.localeCompare(b.product.title, "en"));
}

export function getLowestAvailableSubscription(entries: SubscriptionPriceEntry[]) {
  return entries.filter((entry) => entry.product.availability !== "out_of_stock")
    .reduce<SubscriptionPriceEntry | undefined>((lowest, entry) => !lowest || entry.package.price < lowest.package.price ? entry : lowest, undefined);
}

export function getPricingGuideGraph(entries: SubscriptionPriceEntry[], title: string, description: string) {
  const url = canonicalUrl(PRICING_GUIDE_PATH);
  return [
    ...getPageGraph(PRICING_GUIDE_PATH, title, description, "WebPage", `${url}#price-list`),
    {
      "@type": "ItemList", "@id": `${url}#price-list`, name: "Subscription package prices in BDT",
      numberOfItems: entries.length,
      itemListElement: entries.map((entry, index) => ({
        "@type": "ListItem", position: index + 1,
        item: {
          "@type": "Product", "@id": `${productUrl(entry.product.slug)}#product`,
          name: entry.product.title, url: productUrl(entry.product.slug),
          offers: {
            "@type": "Offer", "@id": `${productUrl(entry.product.slug)}#offer-${encodeURIComponent(entry.package.id)}`,
            name: entry.package.name, price: entry.package.price, priceCurrency: "BDT",
            url: productUrl(entry.product.slug), seller: { "@id": ENTITY_IDS.store },
            availability: `https://schema.org/${entry.product.availability === "out_of_stock" ? "OutOfStock" : entry.product.availability === "limited" ? "LimitedAvailability" : "InStock"}`,
          },
        },
      })),
    },
  ];
}