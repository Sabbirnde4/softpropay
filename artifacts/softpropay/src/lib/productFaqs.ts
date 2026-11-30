import type { Product } from "@/types";
import { getProductAnswerFacts } from "@/lib/productAnswer";

export interface ProductFaq { question: string; answer: string }

const list = (items: string[]) => {
  const clean = items.map((i) => i.trim()).filter(Boolean);
  if (clean.length <= 1) return clean.join("");
  return `${clean.slice(0, -1).join(", ")} and ${clean[clean.length - 1]}`;
};

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: currency || "BDT", maximumFractionDigits: 2 }).format(amount);

/** Real packages only: the catalog mapper adds a synthetic "-default" package when a product has none. */
const realPackages = (product: Product) =>
  product.packages.filter((p) => !p.id.endsWith("-default") && Number.isFinite(p.price) && p.price >= 0);

/**
 * Product Q&A built only from catalog fields. A question is omitted when the
 * store has no fact to answer it, so nothing here is invented copy.
 */
export function getProductFaqs(product: Product, paymentMethods: string[] = []): ProductFaq[] {
  const faqs: ProductFaq[] = [];
  const name = product.title;
  const pkgs = realPackages(product);
  const { cheapestPackage } = getProductAnswerFacts({ ...product, packages: pkgs });

  if (cheapestPackage) {
    const options = pkgs
      .map((p) => `${p.duration.trim() || p.name}: ${money(p.price, product.currency)}`)
      .join("; ");
    faqs.push({
      question: `How much is ${name} in Bangladesh?`,
      answer: `${name} starts at ${money(cheapestPackage.price, product.currency)} for the ${cheapestPackage.name} package.${pkgs.length > 1 ? ` Packages: ${options}.` : ""}`,
    });
  }

  const time = product.deliveryTime.trim();
  const methods = list(product.deliveryMethod);
  if (time || methods) {
    faqs.push({
      question: `How is ${name} delivered, and how fast?`,
      answer: [time && `Delivery time: ${time}.`, methods && `Delivered via ${methods}.`].filter(Boolean).join(" "),
    });
  }

  const pay = list(paymentMethods);
  if (pay) {
    faqs.push({
      question: `How do I pay for ${name}?`,
      answer: `You can pay with ${pay}. After checkout, use Send Money to the number shown on the payment page, then send your payment proof on WhatsApp or Telegram.`,
    });
  }

  if (pkgs.length && pkgs.every((p) => p.accountType)) {
    const types = new Set(pkgs.map((p) => p.accountType));
    const answer = types.size === 1
      ? `All ${name} packages are ${types.has("personal") ? "personal accounts (your own account)" : "shared accounts"}.`
      : `It depends on the package: ${pkgs.map((p) => `${p.name} is ${p.accountType}`).join(", ")}.`;
    faqs.push({ question: `Is ${name} a shared or personal account?`, answer });
  }

  const devices = list(product.supportedDevices);
  if (devices) faqs.push({ question: `What devices does ${name} work on?`, answer: `${name} works on ${devices}.` });

  if (product.region.trim()) faqs.push({
    question: `Where can I use ${name}?`,
    answer: `The listed region for ${name} is ${product.region.trim()}. Check the package restrictions before ordering.`,
  });
  const restrictions = (product.restrictions ?? []).map((value) => value.trim()).filter(Boolean);
  if (restrictions.length) faqs.push({
    question: `What restrictions apply to ${name}?`,
    answer: `${name} has the following listed restrictions: ${restrictions.join(" ")}`,
  });
  faqs.push({
    question: `Is ${name} available to order?`,
    answer: product.availability === "out_of_stock" ? `${name} is currently out of stock on SoftProPay. Contact support about restocking.`
      : product.availability === "limited" ? `${name} has limited availability on SoftProPay. Confirm availability before paying.`
      : `${name} is currently listed as available to order on SoftProPay.`,
  });

  const reqs = product.requirements.map((r) => r.trim()).filter(Boolean);
  if (reqs.length) faqs.push({ question: `What do I need before ordering ${name}?`, answer: reqs.join(" ") });

  const steps = product.activationSteps.map((s) => s.trim()).filter(Boolean);
  if (steps.length) faqs.push({ question: `How do I activate ${name}?`, answer: steps.map((s, i) => `${i + 1}. ${s}`).join(" ") });

  const refund = product.refundPolicy.trim();
  const replace = product.replacementPolicy.trim();
  if (refund || replace) {
    faqs.push({
      question: `What is the refund or replacement policy for ${name}?`,
      answer: [refund && `Refunds: ${refund}`, replace && `Replacement: ${replace}`].filter(Boolean).join(" "),
    });
  }

  faqs.push({
    question: `How do I order ${name}?`,
    answer: `Choose a package and check out on SoftProPay, pay with Send Money on the payment page, then send your payment proof on WhatsApp or Telegram.`,
  });

  return faqs;
}

/** "Last checked" date for prices, formatted for Bangladesh. Null when unknown. */
export function formatLastChecked(iso?: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" }).format(d);
}
