import { describe, expect, it } from "vitest";
import { getProductFaqs, formatLastChecked } from "@/lib/productFaqs";
import { getProductGraph } from "@/lib/schema";
import type { Product } from "@/types";

const product: Product = {
  id: "p", slug: "chatgpt-plus", title: "ChatGPT Plus", brand: "OpenAI", category: "AI", categorySlug: "ai",
  shortDescription: "", description: "", logo: "", startingPrice: 999, currency: "BDT", packages: [],
  supportedDevices: [], region: "", licenseType: "", deliveryMethod: [], deliveryTime: "", availability: "in_stock",
  rating: 5, reviewCount: 0, features: [], requirements: [], activationSteps: [], restrictions: [], refundPolicy: "", replacementPolicy: "",
};
const packages: Product["packages"] = [
  { id: "long", name: "3 months", duration: "3 months", price: 7000, accountType: "personal" },
  { id: "short", name: "1 month", duration: "1 month", price: 350, accountType: "personal" },
];

describe("catalog-based product Q&A", () => {
  it("omits questions for absent catalog facts", () => {
    const faqs = getProductFaqs(product);
    expect(faqs.map((f) => f.question)).toEqual(["How do I order ChatGPT Plus?"]);
  });
  it("does not treat synthetic delivery durations as subscription packages", () => {
    const faqs = getProductFaqs({ ...product, packages: [{ id: "p-default", name: "Standard", duration: "Within 24 hours", price: 999 }] });
    expect(faqs.some((f) => f.question.startsWith("How much"))).toBe(false);
  });
  it("uses the cheapest real price and lists package durations", () => {
    const faqs = getProductFaqs({ ...product, packages });
    const answer = faqs.find((f) => f.question.startsWith("How much"))?.answer.replace(/\s/g, " ");
    expect(answer).toContain("starts at BDT 350");
    expect(answer).toContain("3 months: BDT 7,000");
    expect(answer).not.toContain("999");
  });
  it("omits access-type claims if any package is unlabelled", () => {
    const unlabelled = { id: "other", name: "12 months", duration: "12 months", price: 26000 };
    expect(getProductFaqs({ ...product, packages: [...packages, unlabelled] }).some((f) => f.question.includes("personal account"))).toBe(false);
    expect(getProductFaqs({ ...product, packages }).find((f) => f.question.includes("personal account"))?.answer).toContain("All ChatGPT Plus packages are personal");
  });
  it("uses stated delivery, payment names and policies without warranty promises", () => {
    const faqs = getProductFaqs({ ...product, deliveryTime: "Within 24 hours", deliveryMethod: ["Telegram"], refundPolicy: "No refunds after activation." }, ["bKash", "Nagad"]);
    expect(faqs.find((f) => f.question.includes("delivered"))?.answer).toBe("Delivery time: Within 24 hours. Delivered via Telegram.");
    expect(faqs.find((f) => f.question.includes("pay for"))?.answer).toContain("bKash and Nagad");
    expect(faqs.find((f) => f.question.includes("refund"))?.answer).toBe("Refunds: No refunds after activation.");
    expect(JSON.stringify(faqs)).not.toContain("authorized channels");
  });
  it("shares the exact same answers with the product graph", () => {
    const faqs = getProductFaqs({ ...product, packages });
    const node = getProductGraph(product, "", faqs).find((n) => n["@type"] === "FAQPage");
    expect(node?.["mainEntity"]).toEqual(faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })));
  });
  it("formats the recorded change date in Bangladesh and omits unknown dates", () => {
    expect(formatLastChecked("2026-11-30T20:18:00Z")).toBe("1 December 2026");
    expect(formatLastChecked()).toBeNull();
    expect(formatLastChecked("invalid")).toBeNull();
  });
});
