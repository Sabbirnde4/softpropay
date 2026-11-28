import { describe, it, expect } from "vitest";
import { slugify, metaLengthStatus, cleanFaqs, isPublic } from "@/lib/posts";
import { getArticleGraph } from "@/lib/schema";

describe("posts", () => {
  it("makes a clean web address from a title", () => {
    expect(slugify("How to Buy ChatGPT Plus in Bangladesh?")).toBe("how-to-buy-chatgpt-plus-in-bangladesh");
  });
  it("rates search summary length", () => {
    expect(metaLengthStatus("short")).toBe("short");
    expect(metaLengthStatus("a".repeat(140))).toBe("good");
    expect(metaLengthStatus("a".repeat(200))).toBe("long");
  });
  it("drops incomplete Q&A pairs", () => {
    expect(cleanFaqs([{ question: "Q", answer: "A" }, { question: "Q2", answer: "" }, null])).toEqual([{ question: "Q", answer: "A" }]);
  });
  it("only published posts are public", () => {
    expect(isPublic({ status: "draft" })).toBe(false);
    expect(isPublic({ status: "published" })).toBe(true);
  });
  it("adds FAQ markup only when Q&A exists", () => {
    const base = { slug: "x", title: "T", description: "D", author: "A", topic: "", published_at: null, updated_at: "2026-11-28", cover_url: null };
    expect(getArticleGraph({ ...base, faqs: [] }).some((n) => n["@type"] === "FAQPage")).toBe(false);
    expect(getArticleGraph({ ...base, faqs: [{ question: "Q", answer: "A" }] }).some((n) => n["@type"] === "FAQPage")).toBe(true);
  });
});
