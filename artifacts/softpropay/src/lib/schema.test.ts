import { describe, expect, it } from "vitest";
import { ENTITY_IDS, SITE_URL, getSiteGraph, getPageGraph, getProductGraph, getCatalogGraph, jsonLdScript, productUrl } from "./schema";
import type { Product } from "@/types";

const product: Product = {
  id: "sample", slug: "Test Product / Pro", title: "Test Product", brand: "Test Brand",
  category: "Software", categorySlug: "software", shortDescription: "A product summary.",
  description: "Product details.", logo: "", startingPrice: 999, currency: "BDT",
  packages: [
    { id: "year", name: "Annual", duration: "12 months", price: 1200 },
    { id: "month", name: "Monthly", duration: "1 month", price: 150 },
  ],
  supportedDevices: ["Windows"], region: "Bangladesh", licenseType: "Personal",
  deliveryMethod: ["Email"], deliveryTime: "2 hours", availability: "in_stock",
  rating: 0, reviewCount: 0, features: [], requirements: [], activationSteps: [],
  refundPolicy: "Contact support before activation.", replacementPolicy: "",
};

describe("connected entity graph", () => {
  it("has one store identity and connects the website and real contact details", () => {
    const graph = getSiteGraph("/assets/logo.webp");
    expect(graph.filter((node) => node["@id"] === ENTITY_IDS.store)).toHaveLength(1);
    expect(graph).toContainEqual(expect.objectContaining({ "@id": ENTITY_IDS.website, publisher: { "@id": ENTITY_IDS.store } }));
    expect(graph).toContainEqual(expect.objectContaining({ "@id": ENTITY_IDS.support, telephone: "+8801734222467", email: "support@softpropay.com" }));
    const store = graph.find((node) => node["@id"] === ENTITY_IDS.store);
    expect(store?.["sameAs"]).toEqual(["https://t.me/Sabbirnde"]);
    expect(store).not.toHaveProperty("address");
  });

  it("connects every actual package price to its product and the store", () => {
    const graph = getProductGraph(product, product.shortDescription);
    const offers = graph.filter((node) => node["@type"] === "Offer");
    expect(offers.map((offer) => offer["price"])).toEqual([1200, 150]);
    for (const offer of offers) {
      expect(offer).toMatchObject({ priceCurrency: "BDT", seller: { "@id": ENTITY_IDS.store }, itemOffered: { "@id": `${productUrl(product.slug)}#product` } });
      expect(offer["url"]).toBe(`${productUrl(product.slug)}#product-packages`);
    }
    expect(offers[0]).toMatchObject({ name: "Test Product — Annual", description: "12 months" });
    expect(graph).toContainEqual(expect.objectContaining({ "@type": "ItemPage", mainEntity: { "@id": `${productUrl(product.slug)}#product` } }));
  });

  it("does not invent refund windows, expiry dates, delivery promises, or ratings", () => {
    const graph = getProductGraph(product, product.shortDescription);
    for (const node of graph) {
      expect(node).not.toHaveProperty("priceValidUntil");
      expect(node).not.toHaveProperty("hasMerchantReturnPolicy");
      expect(node).not.toHaveProperty("aggregateRating");
    }
    expect(graph).toContainEqual(expect.objectContaining({
      "@type": "Product", additionalProperty: expect.arrayContaining([{ "@type": "PropertyValue", name: "Delivery time", value: "2 hours" }]),
    }));
  });

  it("uses canonical encoded product IDs consistently across catalog and detail graphs", () => {
    const url = "https://www.softpropay.com/products/Test%20Product%20%2F%20Pro";
    expect(productUrl(product.slug)).toBe(url);
    const catalog = getCatalogGraph([product], "Products", "Browse products");
    const list = catalog.find((node) => node["@type"] === "ItemList");
    expect(list?.["itemListElement"]).toEqual([{ "@type": "ListItem", position: 1, item: { "@type": "Product", "@id": `${url}#product`, name: "Test Product", url } }]);
    expect(getProductGraph(product, "Summary")).toContainEqual(expect.objectContaining({ "@id": `${url}#product` }));
  });

  it("links public pages to the same website and publisher", () => {
    expect(getPageGraph("/about", "About", "About our store", "AboutPage", ENTITY_IDS.store)).toEqual([expect.objectContaining({
      "@id": `${SITE_URL}/about#webpage`, "@type": "AboutPage",
      isPartOf: { "@id": ENTITY_IDS.website }, publisher: { "@id": ENTITY_IDS.store }, mainEntity: { "@id": ENTITY_IDS.store },
    })]);
  });

  it("escapes untrusted product text without changing the parsed graph", () => {
    const name = "</script><script>alert(1)</script>";
    const script = jsonLdScript(getProductGraph({ ...product, title: name }, "Summary"));
    expect(script.children).not.toContain("</script>");
    const parsed: unknown = JSON.parse(script.children);
    expect(parsed).toMatchObject({ "@context": "https://schema.org", "@graph": expect.arrayContaining([expect.objectContaining({ "@type": "Product", name })]) });
  });

  it("keeps unavailable and invalid-price packages from claiming a purchasable offer", () => {
    const graph = getProductGraph({ ...product, availability: "out_of_stock", packages: [
      { id: "valid", name: "Valid", duration: "", price: 150 },
      { id: "invalid", name: "Invalid", duration: "", price: Number.NaN },
    ] }, "Summary");
    const offers = graph.filter((node) => node["@type"] === "Offer");
    expect(offers).toHaveLength(1);
    expect(offers[0]).toMatchObject({ price: 150, availability: "https://schema.org/OutOfStock" });
  });
});