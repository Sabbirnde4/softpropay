import { describe, expect, it } from "vitest";
import { filterContentPosts, CONTENT_RESOURCES } from "./contentHub";
import { getContentHubGraph, jsonLdScript } from "./schema";
import type { Post } from "./posts";

const makePost = (patch: Partial<Post> = {}): Post => ({
  id: "one", slug: "software-guide", title: "Choosing software licenses", topic: "Software",
  question: "Which package?", direct_answer: "Check device limits.", meta_description: "Compare digital products.",
  body: "", author: "SoftProPay Team", faqs: [], cover_url: null, related_product_ids: [],
  status: "published", published_at: "2026-12-01T00:00:00Z",
  created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z", ...patch,
});

describe("content hub", () => {
  it("excludes drafts from public filtering and machine-readable lists", () => {
    const posts = [makePost(), makePost({ id: "draft", slug: "private-draft", status: "draft" })];
    expect(filterContentPosts(posts)).toHaveLength(1);
    expect(JSON.stringify(getContentHubGraph(posts))).not.toContain("private-draft");
  });
  it("combines topic and case-insensitive search across answer fields", () => {
    const posts = [makePost(), makePost({ id: "two", topic: "AI", title: "AI plans", direct_answer: "Choose monthly." })];
    expect(filterContentPosts(posts, "Software", " DEVICE ")).toEqual([posts[0]]);
    expect(filterContentPosts(posts, "AI", "device")).toEqual([]);
    expect(filterContentPosts(posts, "", "monthly")).toEqual([posts[1]]);
  });
  it("lists real public resources even before any posts are published", () => {
    const graph = getContentHubGraph([]);
    const list = graph.find((node) => node["@type"] === "ItemList");
    expect(list?.numberOfItems).toBe(CONTENT_RESOURCES.length);
    expect(graph[0]["@type"]).toBe("CollectionPage");
    expect(JSON.stringify(graph)).toContain("/payment-guide");
  });
  it("links each published article and escapes unsafe schema text", () => {
    const graph = getContentHubGraph([makePost({ title: "</script>Guide" })]);
    const list = graph.find((node) => node["@type"] === "ItemList");
    expect(list?.numberOfItems).toBe(CONTENT_RESOURCES.length + 1);
    expect(JSON.stringify(graph)).toContain("/guides/software-guide");
    expect(jsonLdScript(graph).children).not.toContain("</script>");
  });
});
