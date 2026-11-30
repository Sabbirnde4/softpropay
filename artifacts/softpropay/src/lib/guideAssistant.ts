import { z } from "zod";
import type { Product } from "@/types";
import { siteConfig } from "@/config/siteConfig";
import { paymentMethods } from "@/data/paymentMethods";
import { getSubscriptionPrices } from "@/lib/subscriptionPricing";
import { canonicalUrl, productUrl } from "@/lib/schema";
import { telegramLink, whatsappLink } from "@/lib/generateOrderMessage";

export const guideQuestionSchema = z.object({
  question: z.string().trim().min(1).max(800),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(3000) })).max(8),
});

export const guideAnswerSchema = z.object({
  answer: z.string().trim().min(1).max(3000),
  productSlugs: z.array(z.string()).max(5),
  topic: z.enum(["subscription", "payment", "purchase", "other"]),
});

export type GuideAnswer = z.infer<typeof guideAnswerSchema>;
export type GuideSource = { title: string; url: string; slug?: string };
export type GuideReply = {
  answer: string;
  sources: GuideSource[];
  handoff: { whatsapp: string; telegram: string };
  purchase: boolean;
  checkedAt: string;
};
export type GuideResult = { ok: true; reply: GuideReply } | { ok: false; error: string };

export function isGuideRequestAllowed(origin: string | null, requestUrl: string, fetchSite: string | null) {
  if (!origin || fetchSite === "cross-site") return false;
  try { return new URL(origin).origin === new URL(requestUrl).origin; } catch { return false; }
}

export function getGuideStoreFacts(products: Product[]) {
  return {
    store: { name: siteConfig.businessName, website: canonicalUrl("/"), email: siteConfig.supportEmail },
    payment: {
      methods: paymentMethods.filter((method) => method.isActive).map((method) => ({
        name: method.name, accountType: method.accountType, instructions: method.instructions,
      })),
      workflow: ["Choose a product and package", "Buy Now and complete checkout", "Continue to the Send Money payment page", "Use the number and exact order total on that page; never Cash Out", "Send transaction details and payment proof through WhatsApp or Telegram", "Manual verification before delivery"],
      cannotVerifyPaymentOrOrders: true,
    },
    pricing: { currency: "BDT", basis: "Total package prices, not monthly equivalents or official provider prices", pricesCanChange: true },
    products: getSubscriptionPrices(products).map(({ product, term }) => ({
      slug: product.slug, title: product.title, currency: product.currency,
      availability: product.availability, listedStartingTerm: term,
      packages: product.packages.filter((pkg) => Number.isFinite(pkg.price) && pkg.price >= 0).map((pkg) => ({
        name: pkg.name, price: pkg.price,
        ...(pkg.id !== `${product.id}-default` && pkg.duration.trim() ? { duration: pkg.duration } : {}),
      })),
      ...(product.deliveryTime.trim() ? { deliveryTime: product.deliveryTime } : {}),
      ...(product.licenseType.trim() ? { licenseType: product.licenseType } : {}),
      ...(product.region.trim() ? { region: product.region } : {}),
      ...(product.supportedDevices.length ? { supportedDevices: product.supportedDevices } : {}),
      ...(product.requirements.length ? { requirements: product.requirements } : {}),
      ...(product.restrictions?.length ? { restrictions: product.restrictions } : {}),
      ...(product.refundPolicy.trim() ? { refundPolicy: product.refundPolicy } : {}),
      ...(product.replacementPolicy.trim() ? { replacementPolicy: product.replacementPolicy } : {}),
    })),
  };
}

export function getGuideHandoff(question: string, sources: GuideSource[] = []) {
  const productSources = sources.filter((source) => source.slug).slice(0, 2);
  const message = [
    `Hi ${siteConfig.businessName}, I have a purchase enquiry from the subscription pricing guide.`,
    question.slice(0, 800),
    ...productSources.map((source) => `${source.title}: ${source.url}`),
    "Please confirm the package, current total price, availability and payment instructions.",
  ].join("\n\n");
  return { whatsapp: whatsappLink(message), telegram: telegramLink(message) };
}

export function buildGuideReply(answer: GuideAnswer, products: Product[], question: string, checkedAt: string): GuideReply {
  const eligible = getSubscriptionPrices(products).map((entry) => entry.product);
  const sources: GuideSource[] = [...new Set(answer.productSlugs)].flatMap((slug) => {
    const product = eligible.find((item) => item.slug === slug);
    return product ? [{ title: product.title, url: productUrl(product.slug), slug: product.slug }] : [];
  });
  sources.push({ title: "Subscription pricing guide", url: canonicalUrl("/subscription-pricing-bd") });
  if (answer.topic === "payment" || answer.topic === "purchase") sources.push({ title: "Payment guide", url: canonicalUrl("/payment-guide") });
  return { answer: answer.answer, sources, handoff: getGuideHandoff(question, sources), purchase: answer.topic === "purchase", checkedAt };
}