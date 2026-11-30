import { describe, expect, it } from "vitest";
import type { Product } from "@/types";
import { getProductAnswerFacts, getProductSummary } from "./productAnswer";
import { getProductFaqs } from "./productFaqs";

const product: Product = {
  id: "test", slug: "test", title: "Test subscription", brand: "Test",
  category: "Software", categorySlug: "software", shortDescription: "Existing product summary.",
  description: "", logo: "", startingPrice: 999, currency: "BDT",
  packages: [
    { id: "annual", name: "Annual", duration: "12 months", price: 1200 },
    { id: "monthly", name: "Monthly", duration: "1 month", price: 150 },
  ],
  supportedDevices: ["Windows"], region: "Bangladesh", licenseType: "Personal",
  deliveryMethod: ["Email"], deliveryTime: "2 hours", availability: "in_stock",
  rating: 0, reviewCount: 0, features: [], requirements: [], activationSteps: [],
  refundPolicy: "", replacementPolicy: "",
};

describe("product answer facts", () => {
  it("builds a citable answer using the real cheapest price and its duration", () => {
    const answer = getProductSummary(product);
    expect(answer).toContain("150");
    expect(answer).toContain("Monthly (1 month)");
    expect(answer).not.toContain("999");
    expect(getProductSummary({ ...product, availability: "out_of_stock" })).toContain("Currently out of stock");
    expect(getProductSummary({ ...product, packages: [] })).toContain("contact support for package pricing");
  });

  it("answers region, availability and restrictions without inventing missing facts", () => {
    const faqs = getProductFaqs({ ...product, restrictions: ["One device only"], availability: "limited" });
    expect(faqs).toContainEqual(expect.objectContaining({ answer: expect.stringContaining("One device only") }));
    expect(faqs).toContainEqual(expect.objectContaining({ answer: expect.stringContaining("limited availability") }));
    expect(faqs).toContainEqual(expect.objectContaining({ answer: expect.stringContaining("Bangladesh") }));
    expect(getProductFaqs({ ...product, region: "", restrictions: [] }).some((faq) => faq.question.startsWith("Where can") || faq.question.startsWith("What restrictions"))).toBe(false);
  });
  it("uses the cheapest actual package rather than an unrelated starting price", () => {
    expect(getProductAnswerFacts(product).cheapestPackage).toEqual(product.packages[1]);
    expect(getProductAnswerFacts(product).cheapestPackage?.price).toBe(150);
  });

  it("preserves configured delivery facts without adding instant-delivery promises", () => {
    expect(getProductAnswerFacts(product).details).toContainEqual({ label: "Delivery time", value: "2 hours" });
    expect(getProductAnswerFacts(product).details).toContainEqual({ label: "Delivery method", value: "Email" });
  });

  it("omits missing details instead of inventing answers", () => {
    expect(getProductAnswerFacts({ ...product, deliveryTime: "", deliveryMethod: [], supportedDevices: [], region: "", licenseType: "" }).details).toEqual([]);
    expect(getProductAnswerFacts({ ...product, packages: [] }).cheapestPackage).toBeUndefined();
  });

  it("reports an out-of-stock product as unavailable", () => {
    expect(getProductAnswerFacts({ ...product, availability: "out_of_stock" }).available).toBe(false);
    expect(getProductAnswerFacts(product).available).toBe(true);
  });
});