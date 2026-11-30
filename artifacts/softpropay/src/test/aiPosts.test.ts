import { describe, expect, it } from "vitest";
import { findUnknownPrices, validateAiPost, buildCatalogFacts, type CatalogRow } from "@/lib/aiPosts";

const row = (o: Partial<CatalogRow>): CatalogRow => ({ id: "11111111-1111-1111-1111-111111111111", slug: "chatgpt-plus", title: "ChatGPT Plus", brand: "OpenAI", category: null, categoryId: null, shortDescription: "", availability: "in_stock", deliveryTime: "", features: [], refundPolicy: "", replacementPolicy: "", packages: [{ name: "1 Month", duration: "30 days", price: 350, accountType: "personal" }], ...o });
const out = { title: "ChatGPT Plus price in Bangladesh", question: "How much is ChatGPT Plus in BD?", direct_answer: "ChatGPT Plus costs ৳350 for one month at SoftProPay, paid with bKash.", body: "x".repeat(450), faqs: [1, 2, 3].map((n) => ({ question: `Q${n}?`, answer: `A${n}` })), meta_description: "m".repeat(80), topic: "AI", related_product_ids: ["11111111-1111-1111-1111-111111111111"] };

describe("AI post rules", () => {
  it("flags taka amounts that are not catalog prices", () => {
    expect(findUnknownPrices("Only ৳350 or Tk 1,200 or 500 BDT", [350])).toEqual([1200, 500]);
  });
  it("rejects a post with an invented price", () => {
    const r = validateAiPost({ ...out, direct_answer: "It costs ৳299 for a month at SoftProPay right now ok." }, [row({})], []);
    expect(r.ok).toBe(false);
  });
  it("rejects a duplicate question and makes slugs unique", () => {
    expect(validateAiPost(out, [row({})], [{ slug: "x", question: "How much is ChatGPT Plus in BD" }]).ok).toBe(false);
    const r = validateAiPost(out, [row({})], [{ slug: "chatgpt-plus-price-in-bangladesh", question: "other" }]);
    expect(r.ok && r.post.slug).toBe("chatgpt-plus-price-in-bangladesh-2");
  });
  it("excludes risky products from the facts", () => {
    expect(buildCatalogFacts([row({}), row({ id: "2", title: "Turnitin Check" })]).map((r) => r.title)).toEqual(["ChatGPT Plus"]);
  });
});
