import { z } from "zod";
import { slugify, cleanFaqs, type PostFaq } from "@/lib/posts";

export const POST_KINDS = ["auto", "product_guide", "price_comparison", "how_to_buy"] as const;
export const aiPostRequestSchema = z.object({
  kind: z.enum(POST_KINDS),
  productIds: z.array(z.string().uuid()).max(8).default([]),
  categoryId: z.string().uuid().nullable().default(null),
});
export type AiPostRequest = z.infer<typeof aiPostRequestSchema>;

/** Products the owner excluded from promotion for policy reasons. */
export const EXCLUDED_PRODUCT = /stealth|turnitin|proxy|vpn/i;

export type CatalogRow = {
  id: string; slug: string; title: string; brand: string; category: string | null; categoryId: string | null;
  shortDescription: string; availability: string; deliveryTime: string; features: string[];
  refundPolicy: string; replacementPolicy: string;
  packages: { name: string; duration: string; price: number; accountType: "shared" | "personal" | null }[];
};

export function buildCatalogFacts(rows: CatalogRow[]): CatalogRow[] {
  return rows.filter((r) => !EXCLUDED_PRODUCT.test(r.title) && r.packages.length > 0);
}

export const aiPostOutputSchema = z.object({
  title: z.string().min(10).max(120),
  question: z.string().min(10).max(200),
  direct_answer: z.string().min(40).max(600),
  body: z.string().min(400),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })).min(3).max(8),
  meta_description: z.string().min(50).max(200),
  topic: z.string().min(2).max(60),
  related_product_ids: z.array(z.string()).min(1).max(8),
});
export type AiPostOutput = z.infer<typeof aiPostOutputSchema>;

export const aiPostJsonSchema = {
  type: "object", additionalProperties: false,
  required: ["title", "question", "direct_answer", "body", "faqs", "meta_description", "topic", "related_product_ids"],
  properties: {
    title: { type: "string" }, question: { type: "string" }, direct_answer: { type: "string" }, body: { type: "string" },
    faqs: { type: "array", items: { type: "object", additionalProperties: false, required: ["question", "answer"], properties: { question: { type: "string" }, answer: { type: "string" } } } },
    meta_description: { type: "string" }, topic: { type: "string" },
    related_product_ids: { type: "array", items: { type: "string" } },
  },
} as const;

/** Every taka amount mentioned (৳, Tk, BDT) must be a real catalog package price. */
export function findUnknownPrices(text: string, allowed: number[]): number[] {
  const set = new Set(allowed.map((n) => Math.round(n)));
  const re = /(?:৳\s*|(?:tk|bdt|taka)\.?\s*)([\d,]+(?:\.\d+)?)|([\d,]+(?:\.\d+)?)\s*(?:৳|tk\b|bdt\b|taka\b)/gi;
  const bad: number[] = [];
  for (const m of text.matchAll(re)) {
    const n = Math.round(Number((m[1] ?? m[2] ?? "").replace(/,/g, "")));
    if (Number.isFinite(n) && !set.has(n)) bad.push(n);
  }
  return bad;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export type ValidatedPost = Omit<AiPostOutput, "faqs"> & { faqs: PostFaq[]; slug: string };

export function validateAiPost(
  out: AiPostOutput, catalog: CatalogRow[], existing: { slug: string; question: string }[],
): { ok: true; post: ValidatedPost } | { ok: false; error: string } {
  const ids = new Set(catalog.map((c) => c.id));
  const related = out.related_product_ids.filter((id) => ids.has(id));
  if (!related.length) return { ok: false, error: "The AI did not link any real products." };
  const faqs = cleanFaqs(out.faqs);
  if (faqs.length < 3) return { ok: false, error: "The AI did not return enough complete questions and answers." };
  if (!out.direct_answer.trim()) return { ok: false, error: "The AI did not write a direct answer." };
  const prices = catalog.flatMap((c) => c.packages.map((p) => p.price));
  const all = [out.title, out.question, out.direct_answer, out.body, out.meta_description, ...faqs.flatMap((f) => [f.question, f.answer])].join("\n");
  const bad = findUnknownPrices(all, prices);
  if (bad.length) return { ok: false, error: `The AI mentioned prices not in your catalog (৳${bad.slice(0, 3).join(", ৳")}), so nothing was published.` };
  const q = norm(out.question);
  if (existing.some((e) => norm(e.question) === q)) return { ok: false, error: "A post answering this question already exists." };
  const base = slugify(out.title) || "guide";
  const taken = new Set(existing.map((e) => e.slug));
  let slug = base; let i = 2;
  while (taken.has(slug)) slug = `${base}-${i++}`;
  return { ok: true, post: { ...out, faqs, related_product_ids: related, slug } };
}
