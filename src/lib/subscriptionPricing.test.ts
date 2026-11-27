import { describe, expect, it } from "vitest";
import type { Product } from "@/types";
import { getLowestAvailableSubscription, getPricingGuideGraph, getSubscriptionPrices } from "./subscriptionPricing";

const product: Product = {
  id: "test", slug: "test-plan", title: "Test subscription", brand: "Test",
  category: "AI", categorySlug: "ai-subscriptions", shortDescription: "", description: "", logo: "",
  startingPrice: 999, currency: "BDT",
  packages: [
    { id: "annual", name: "Annual", duration: "12 months", price: 1200 },
    { id: "monthly", name: "Monthly", duration: "1 month", price: 150 },
  ],
  supportedDevices: [], region: "Bangladesh", licenseType: "", deliveryMethod: ["Email"],
  deliveryTime: "30 minutes", availability: "in_stock", rating: 0, reviewCount: 0,
  features: [], requirements: [], activationSteps: [], refundPolicy: "", replacementPolicy: "",
};

describe("Bangladesh subscription pricing", () => {
  it("uses the cheapest actual package total without monthly conversion", () => {
    expect(getSubscriptionPrices([product])[0]).toMatchObject({ package: { price: 150, name: "Monthly" }, term: "1 month" });
    const annual = product.packages[0];
    if (!annual) throw new Error("Annual package fixture missing");
    expect(getSubscriptionPrices([{ ...product, packages: [annual] }])[0]?.package.price).toBe(1200);
  });

  it("never describes a synthetic delivery duration as subscription validity", () => {
    const fallback = { ...product, packages: [{ id: "test-default", name: "Standard", price: 349, duration: "30 minutes" }] };
    expect(getSubscriptionPrices([fallback])[0]?.term).toBe("Check product details");
    expect(getSubscriptionPrices([{ ...fallback, title: "Example Pro 3 Months" }])[0]?.term).toBe("3 Months");
  });

  it("excludes one-time keys and single-file services", () => {
    expect(getSubscriptionPrices([{ ...product, title: "Windows 10 Pro Retail Key" }, { ...product, title: "Turnitin Single File Check" }])).toEqual([]);
  });

  it("excludes standalone credit bundles without a subscription term", () => {
    expect(getSubscriptionPrices([{ ...product, title: "API 131K Credit", packages: [{ id: "test-default", name: "Standard", duration: "30 minutes", price: 599 }] }])).toEqual([]);
  });

  it("does not treat a capacity-only proxy listing as a subscription", () => {
    const proxy = { ...product, title: "Premium Rotating Proxy", categorySlug: "streaming", shortDescription: "HTTP / SOCKS5 1Gb", packages: [{ id: "test-default", name: "Standard", duration: "30 minutes", price: 49 }] };
    expect(getSubscriptionPrices([proxy])).toEqual([]);
  });

  it("does not invent currency conversions for non-BDT records", () => {
    expect(getSubscriptionPrices([{ ...product, currency: "USD" }])).toEqual([]);
  });

  it("excludes out-of-stock listings from the available starting price", () => {
    const entries = getSubscriptionPrices([product, { ...product, id: "unavailable", availability: "out_of_stock", packages: [{ id: "cheap", name: "Monthly", duration: "1 month", price: 49 }] }]);
    expect(getLowestAvailableSubscription(entries)?.package.price).toBe(150);
    expect(getLowestAvailableSubscription(getSubscriptionPrices([{ ...product, availability: "out_of_stock" }]))).toBeUndefined();
  });

  it("publishes the same BDT package price and canonical offer identity in the graph", () => {
    const graph = getPricingGuideGraph(getSubscriptionPrices([product]), "Pricing", "Package prices");
    expect(graph).toContainEqual(expect.objectContaining({
      "@type": "ItemList", numberOfItems: 1,
      itemListElement: [expect.objectContaining({ item: expect.objectContaining({
        "@id": "https://www.softpropay.com/products/test-plan#product",
        offers: expect.objectContaining({ "@id": "https://www.softpropay.com/products/test-plan#offer-monthly", price: 150, priceCurrency: "BDT" }),
      }) })],
    }));
  });
});