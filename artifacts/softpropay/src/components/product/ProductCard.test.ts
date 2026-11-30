import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Product } from "@/types";
import { ProductCard } from "./ProductCard";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, params, children, ...props }: {
    to: string; params: { slug: string }; children: ReactNode;
  }) => createElement("a", { ...props, href: to.replace("$slug", encodeURIComponent(params.slug)) }, children),
}));

const product: Product = {
  id: "sample", title: "Sample subscription", slug: "sample", brand: "Sample",
  category: "Software", categorySlug: "software", shortDescription: "A sample subscription.",
  description: "", logo: "S", startingPrice: 100, originalPrice: 200,
  discountPercentage: 50, currency: "BDT", badge: "Best seller", isInstantDelivery: true,
  packages: [{ id: "monthly", name: "Monthly", duration: "1 month", price: 100 }],
  availability: "in_stock", supportedDevices: [], region: "", licenseType: "",
  deliveryMethod: [], deliveryTime: "", features: [], requirements: [], activationSteps: [],
  refundPolicy: "", replacementPolicy: "", rating: 0, reviewCount: 0,
};

const render = (availability: Product["availability"]) =>
  renderToStaticMarkup(createElement(ProductCard, { product: { ...product, availability } }));

describe("product card stock state", () => {
  it("keeps card content compact instead of pushing actions below a blank spacer", () => {
    const html = render("in_stock");
    expect(html).not.toContain("mt-auto");
    expect(html).toContain("self-start");
    expect(html).toContain("aspect-[2/1]");
    expect(html).toContain("sm:line-clamp-2");
  });
  it("shows stock-out status and a disabled action instead of an order message", () => {
    const html = render("out_of_stock");
    expect(html).toContain("Out of stock");
    expect(html).toMatch(/<button[^>]*disabled/);
    expect(html).toContain("Ask restock");
    expect(html).not.toContain("Instant delivery");
    expect(html).not.toContain("Best seller");
    expect(html).not.toContain("-50%");
    const href = /href="(https:\/\/wa\.me\/[^"]+)"/.exec(html)?.[1];
    const message = new URL(href!).searchParams.get("text");
    expect(message).toContain("When will it be available again?");
    expect(message).not.toContain("DGS-XXXXX");
    // Details remain accessible through the image and product title.
    expect(html).toContain('href="/products/sample"');
  });

  it("keeps normal actions and instant-delivery information for available products", () => {
    const html = render("in_stock");
    expect(html).toContain("View details");
    expect(html).toContain("Instant delivery");
    expect(html).toContain("Best seller");
    expect(html).not.toContain("Ask restock");
    expect(html).not.toMatch(/<button[^>]*disabled/);
  });

  it("marks limited stock without disabling available products", () => {
    const html = render("limited");
    expect(html).toContain("Limited stock");
    expect(html).toContain("View details");
    expect(html).not.toContain("Out of stock");
  });
});
