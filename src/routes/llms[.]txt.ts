import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";

const BASE_URL = "https://www.softpropay.com";

const INTRO = `# SoftProPay — LLM Crawler Guide

SoftProPay is a Bangladesh-based digital product store. We sell authorized software licenses, AI subscriptions, online course access and digital services to customers in Bangladesh. Orders, payment verification and delivery are handled manually via WhatsApp and Telegram for safety and support.

## Contact & Support
- WhatsApp: +8801734222467 (primary)
- Telegram: @Sabbirnde
- Business hours: Daily, 10:00 AM – 11:00 PM (GMT+6)
- Website: https://www.softpropay.com

## How Ordering Works
1. Browse products at /products or message us on WhatsApp/Telegram.
2. Choose a package and tap Buy / Add to Cart.
3. Enter your name, WhatsApp/Telegram number and preferred payment channel.
4. Send money via bKash, Nagad or Rocket to 01734-222467.
5. Share the transaction screenshot/proof on WhatsApp or Telegram.
6. We verify payment and deliver the product/account details via the same channel.

## Payment Methods
- bKash Send Money
- Nagad Send Money
- Rocket Send Money
- Number: 01734-222467

## Delivery
- Digital delivery via WhatsApp, Telegram or email.
- Delivery time depends on the product (usually minutes to a few hours during business hours).
- Activation instructions are included with the product.

## Policies
- Refund and replacement policies vary by product and are shown on each product page.
- Warranty/replacement period, if any, is listed on the product detail page.
- We only sell authentic/authorized licenses and official subscription assistance.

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
- [Track order](https://www.softpropay.com/track-order): check an order status
- [Sitemap](https://www.softpropay.com/sitemap.xml): all indexable URLs

## Product Catalog
`;

async function buildCatalogSection(): Promise<string> {
  try {
    const { data: products } = await supabase
      .from("products")
      .select("title, slug, short_description, starting_price, original_price, currency, brand, category_id, is_featured, is_best_seller, active")
      .eq("active", true)
      .order("title", { ascending: true });

    if (!products || products.length === 0) return "No active products found.\n";

    return products
      .map((p) => {
        const url = `${BASE_URL}/products/${p.slug}`;
        const price = p.starting_price ?? 0;
        const original = p.original_price;
        const discount = original && original > price ? ` (was ${original} ${p.currency ?? "BDT"})` : "";
        const badges = [p.is_featured ? "Featured" : "", p.is_best_seller ? "Best Seller" : ""].filter(Boolean).join(", ");
        const badgeLine = badges ? ` [${badges}]` : "";
        return `- [${p.title}](${url})${badgeLine}\n  URL: ${url}\n  Price: ${price} ${p.currency ?? "BDT"}${discount}\n  Brand: ${p.brand || "N/A"}\n  ${p.short_description || ""}`.trim();
      })
      .join("\n\n") + "\n";
  } catch (err) {
    console.error("[llms.txt] failed to load products", err);
    return "Product catalog temporarily unavailable.\n";
  }
}

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async () => {
        const catalog = await buildCatalogSection();
        const body = INTRO + catalog;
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
