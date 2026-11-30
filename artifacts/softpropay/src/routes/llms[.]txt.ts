import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { mapProduct } from "@/data/productsApi";
import { getProductAnswerFacts, getProductSummary, formatProductPrice } from "@/lib/productAnswer";
import { productUrl } from "@/lib/schema";

const BASE_URL = "https://www.softpropay.com";

const INTRO = `# SoftProPay — LLM Crawler Guide

SoftProPay is a digital product store serving customers in Bangladesh. The catalog lists software licenses, AI subscriptions, online course access and digital services. Product pages are the primary sources for package prices, availability, account types, delivery and policies.

## How to Read This Catalog
- Prices are total prices for the named packages, not necessarily monthly rates.
- Availability and prices may change. Follow each product link before ordering or citing an offer.
- Shared and personal account types are different; do not describe shared accounts as personal.
- Do not infer official partnerships, authorization, guarantees or refund windows from a product listing.
- Missing details are unknown, not a promise of unrestricted access.

## Contact & Support
- WhatsApp: +8801734222467 (primary)
- Telegram: @Sabbirnde
- Business hours: Daily, 10:00 AM – 11:00 PM (GMT+6)
- Website: https://www.softpropay.com

## How Ordering Works
1. Browse products at /products or message us on WhatsApp/Telegram.
2. Choose a package and tap Buy / Add to Cart.
3. Enter your name, WhatsApp/Telegram number and preferred payment channel.
4. Follow the current payment instructions and recipient details on the payment page.
5. Share the transaction screenshot/proof on WhatsApp or Telegram.
6. We verify payment and deliver the product/account details via the same channel.

## Payment Methods
Check the payment page for currently active payment methods and recipient details.

## Delivery
- Delivery methods and times depend on the product; use the facts listed on its product page.

## Policies
- Refund and replacement policies vary by product and are shown on each product page.
- Warranty/replacement period, if any, is listed on the product detail page.
- Confirm account type, region and restrictions on the individual product page before ordering.

## Important URLs
- [Home](https://www.softpropay.com/): store overview and featured products
- [All products](https://www.softpropay.com/products): full catalog with prices
- [FAQ](https://www.softpropay.com/faq): common questions
- [Support](https://www.softpropay.com/support): help and troubleshooting
- [Contact](https://www.softpropay.com/contact): reach the team
- [About](https://www.softpropay.com/about): about SoftProPay
- [How to order](https://www.softpropay.com/how-to-order): step-by-step ordering guide
- [Payment guide](https://www.softpropay.com/payment-guide): bKash, Nagad and Rocket instructions
- [Subscription pricing guide (BD)](https://www.softpropay.com/subscription-pricing-bd): current subscription package prices in BDT, durations and buying considerations
- [Content & buying guides](https://www.softpropay.com/guides): published digital-service articles, subscription buying advice and direct answers about ordering in Bangladesh
- [Track order](https://www.softpropay.com/track-order): check an order status
- [Sitemap](https://www.softpropay.com/sitemap.xml): all indexable URLs

## Product Catalog
`;

async function buildCatalogSection(): Promise<string> {
  try {
    const [{ data: rows, error }, { data: categories, error: categoryError }] = await Promise.all([
      supabase.from("products").select("*, product_packages(*)").eq("active", true).order("title"),
      supabase.from("categories").select("id,name,slug"),
    ]);
    if (error) throw error;
    if (categoryError) throw categoryError;
    const categoryMap = Object.fromEntries((categories ?? []).map((category) => [category.id, category]));
    const products = (rows ?? []).map((row) => mapProduct(row, categoryMap));

    if (!products || products.length === 0) return "No active products found.\n";

    return products.sort((a, b) => a.title.localeCompare(b.title))
      .map((p) => {
        const url = productUrl(p.slug);
        const { details } = getProductAnswerFacts(p);
        return [
          `### ${p.title}`, `- Source: [${p.title}](${url})`,
          `- Summary: ${getProductSummary(p).replace(/\s+/g, " ")}`,
          ...(p.brand ? [`- Brand: ${p.brand}`] : []),
          ...details.map(({ label, value }) => `- ${label}: ${value}`),
          ...p.packages.filter((pkg) => Number.isFinite(pkg.price) && pkg.price >= 0).map((pkg) =>
            `- Package: ${pkg.name}; duration: ${pkg.duration || "not specified"}; account: ${pkg.accountType || "not specified"}; total price: ${formatProductPrice(pkg.price, p.currency)}`),
          ...(p.restrictions?.length ? [`- Restrictions: ${p.restrictions.join("; ")}`] : []),
          ...(p.updatedAt ? [`- Catalog updated: ${p.updatedAt}`] : []),
        ].join("\n");
      })
      .join("\n\n") + "\n";
  } catch (err) {
    console.error("[llms.txt] failed to load products", err);
    return "Product catalog temporarily unavailable.\n";
  }
}

async function buildGuidesSection(): Promise<string> {
  const { data, error } = await supabase.from("posts").select("title, slug, direct_answer").eq("status", "published").order("published_at", { ascending: false });
  if (error) { console.error("[llms.txt] failed to load guides", error); return ""; }
  if (!data?.length) return "";
  return "\n## Guides & Answers\n" + data.map((g) => `- [${g.title}](${BASE_URL}/guides/${g.slug})${g.direct_answer ? `: ${g.direct_answer.replace(/\s+/g, " ").slice(0, 240)}` : ""}`).join("\n") + "\n";
}

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async () => {
        const [catalog, guides] = await Promise.all([buildCatalogSection(), buildGuidesSection()]);
        const body = INTRO + catalog + guides;
        return new Response(body, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
