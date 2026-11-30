import { describe, expect, it } from "vitest";
import type { Product } from "@/types";
import { buildCatalogDraft, canDraftProduct, catalogDraftSnapshot } from "./catalogDraft";

export const product: Product = {
  id: "00000000-0000-4000-8000-000000000001", slug: "sample-product", title: "Sample Product",
  brand: "Sample", category: "Software", categorySlug: "software",
  shortDescription: "A catalog description.", description: "", logo: "",
  startingPrice: 9999, currency: "BDT", availability: "out_of_stock",
  packages: [{ id: "monthly", name: "Monthly", duration: "30 days", price: 150, accountType: "shared" }],
  supportedDevices: ["Windows"], region: "Bangladesh", licenseType: "Subscription",
  deliveryMethod: ["Email"], deliveryTime: "Within 6 hours", features: ["Listed feature"],
  requirements: ["Existing account"], activationSteps: ["Follow emailed instructions"],
  restrictions: ["One device"], refundPolicy: "Contact support.", replacementPolicy: "",
  rating: 0, reviewCount: 0,
};

describe("catalog guide drafts", () => {
  it("always saves as a draft with no publication date or AI attribution", () => {
    const draft = buildCatalogDraft(product, "unique-version");
    expect(draft).toMatchObject({ status: "draft", published_at: null, source: "manual", slug: "unique-version" });
    expect(draft.related_product_ids).toEqual([product.id]);
    expect(draft.direct_answer).toContain("150");
    expect(draft.direct_answer).not.toContain("9,999");
    expect(draft.direct_answer).toContain("out of stock");
    expect(draft.body).toContain("30 days | shared");
    expect(draft.body).toContain("Within 6 hours");
    expect(draft.body).toContain("One device");
    expect(draft.body).toContain("https://www.softpropay.com/products/sample-product");
    expect(draft.faqs.length).toBeGreaterThan(3);
  });

  it("does not invent absent delivery, refund or account details", () => {
    const draft = buildCatalogDraft({
      ...product, deliveryTime: "", deliveryMethod: [], refundPolicy: "", replacementPolicy: "",
      packages: [{ id: "pkg", name: "Standard", duration: "", price: 200 }],
    }, "version");
    expect(draft.body).toContain("confirm delivery details");
    expect(draft.body).toContain("Not specified");
    expect(draft.body).not.toContain("## What are the refund");
    expect(draft.body).not.toContain("instant");
  });

  it("preserves excluded product rules and skips synthetic or invalid packages", () => {
    expect(canDraftProduct({ ...product, title: "VPN package" })).toBe(false);
    expect(canDraftProduct({ ...product, packages: [{ id: "test-default", name: "Standard", duration: "", price: 0 }] })).toBe(false);
    expect(canDraftProduct({ ...product, packages: [{ id: "pkg", name: "Bad", duration: "", price: NaN }] })).toBe(false);
  });

  it("changes version facts for price edits but not rating or timestamp updates", () => {
    expect(catalogDraftSnapshot({ ...product, updatedAt: "2026-01-01", rating: 5 })).toEqual(catalogDraftSnapshot(product));
    expect(catalogDraftSnapshot({ ...product, packages: [{ ...product.packages[0], price: 250 }] })).not.toEqual(catalogDraftSnapshot(product));
  });
});
