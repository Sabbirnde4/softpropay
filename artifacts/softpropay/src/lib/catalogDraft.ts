import type { Product } from "@/types";
import { formatProductPrice, getProductSummary } from "@/lib/productAnswer";
import { getProductFaqs } from "@/lib/productFaqs";
import { productUrl } from "@/lib/schema";
import { EXCLUDED_PRODUCT } from "@/lib/aiPosts";

/** Snapshot excludes timestamps and ratings: unchanged facts must not create duplicates. */
export function catalogDraftSnapshot(product: Product) {
  return {
    id: product.id, slug: product.slug, title: product.title, brand: product.brand,
    category: product.category, currency: product.currency, shortDescription: product.shortDescription,
    availability: product.availability, deliveryTime: product.deliveryTime,
    deliveryMethod: product.deliveryMethod, region: product.region, licenseType: product.licenseType,
    supportedDevices: product.supportedDevices, features: product.features,
    requirements: product.requirements, activationSteps: product.activationSteps,
    restrictions: product.restrictions ?? [], refundPolicy: product.refundPolicy,
    replacementPolicy: product.replacementPolicy,
    packages: product.packages.map(({ name, duration, price, accountType, description }) => ({
      name, duration, price, accountType, description,
    })).sort((a, b) => a.price - b.price || a.name.localeCompare(b.name)),
  };
}

export function canDraftProduct(product: Product) {
  return !EXCLUDED_PRODUCT.test(product.title) && product.packages.some(
    (pkg) => !pkg.id.endsWith("-default") && Number.isFinite(pkg.price) && pkg.price >= 0,
  );
}

const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/[\r\n]+/g, " ");

/** Catalog-derived, not AI-generated. No made-up comparisons, guarantees or claims. */
export function buildCatalogDraft(product: Product, slug: string) {
  const title = `${product.title}: packages, price and buying guide`;
  const answer = getProductSummary(product);
  const faqs = getProductFaqs(product);
  const packages = product.packages.filter((pkg) => Number.isFinite(pkg.price) && pkg.price >= 0);
  const sections = [
    `## What is ${product.title}, and how much does it cost?\n\n${answer}`,
    `## Which ${product.title} packages are listed?\n\nPrices below are total package prices, not normalized monthly rates.\n\n| Package | Duration | Account type | Total price |\n| --- | --- | --- | --- |\n${packages.map((pkg) => `| ${cell(pkg.name)} | ${cell(pkg.duration || "Not specified")} | ${pkg.accountType || "Not specified"} | ${formatProductPrice(pkg.price, product.currency)} |`).join("\n")}`,
    product.features.length ? `## What features are listed?\n\n${product.features.map((f) => `- ${f}`).join("\n")}` : "",
    `## How is ${product.title} delivered?\n\n${[
      product.deliveryTime && `Listed delivery time: ${product.deliveryTime}.`,
      product.deliveryMethod.length && `Listed delivery methods: ${product.deliveryMethod.join(", ")}.`,
      !product.deliveryTime && !product.deliveryMethod.length && "Contact SoftProPay support to confirm delivery details before paying.",
    ].filter(Boolean).join(" ")}`,
    `## What should I check before ordering?\n\n${[
      product.region && `- Listed region: ${product.region}`,
      product.supportedDevices.length && `- Supported devices: ${product.supportedDevices.join(", ")}`,
      product.licenseType && `- License: ${product.licenseType}`,
      ...product.requirements.map((r) => `- Requirement: ${r}`),
      ...(product.restrictions ?? []).map((r) => `- Restriction: ${r}`),
      "- Confirm the selected package, duration, account type and current availability before payment.",
    ].filter(Boolean).join("\n")}`,
    product.activationSteps.length ? `## How do I activate ${product.title}?\n\n${product.activationSteps.map((step, index) => `${index + 1}. ${step}`).join("\n")}` : "",
    product.refundPolicy || product.replacementPolicy ? `## What are the refund and replacement terms?\n\n${[
      product.refundPolicy && `Refunds: ${product.refundPolicy}`,
      product.replacementPolicy && `Replacement: ${product.replacementPolicy}`,
    ].filter(Boolean).join("\n\n")}` : "",
    `## How do I order ${product.title}?\n\n1. Open the [${product.title} product page](${productUrl(product.slug)}).\n2. Compare packages and confirm the current price and availability.\n3. Follow checkout and the current payment instructions.\n4. Contact SoftProPay through the listed support channel for payment verification and delivery.`,
    `## Source and price freshness\n\nSource: [${product.title} on SoftProPay](${productUrl(product.slug)}). This guide summarizes the catalog, not an independent review. Prices and availability can change; check the linked product page before ordering.`,
  ].filter(Boolean);
  return {
    slug, title, question: `What are the price, packages and buying requirements for ${product.title}?`,
    direct_answer: answer, body: `${sections.join("\n\n")}\n\n<!-- catalog-version:${slug} -->`,
    faqs: faqs.map(({ question, answer: text }) => ({ question, answer: text })),
    meta_description: `${product.title} package prices, durations, availability and buying requirements on SoftProPay. Check current catalog details before ordering.`.slice(0, 160),
    topic: product.category || "Product guides", related_product_ids: [product.id],
    author: "SoftProPay Team", status: "draft" as const, published_at: null, source: "manual",
  };
}
