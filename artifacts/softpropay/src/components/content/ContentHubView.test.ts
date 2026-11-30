import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ContentHubView } from "./ContentHubView";
import type { Post } from "@/lib/posts";
import { CONTENT_RESOURCES } from "@/lib/contentHub";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, params, children, ...props }: { to: string; params?: { slug: string }; children: ReactNode }) =>
    createElement("a", { ...props, href: params ? to.replace("$slug", params.slug) : to }, children),
}));

const article: Post = {
  id: "one", slug: "buyer-checklist", title: "Digital service buyer checklist",
  question: "", direct_answer: "Check device and account restrictions.", body: "", faqs: [],
  meta_description: "", cover_url: null, topic: "Software", author: "SoftProPay Team",
  related_product_ids: [], status: "published", published_at: "2026-12-01T00:00:00Z",
  created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z",
};

describe("public content hub", () => {
  it("renders crawlable article links, direct answers and accurate dates", () => {
    const html = renderToStaticMarkup(createElement(ContentHubView, { posts: [article] }));
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toContain('href="/guides/buyer-checklist"');
    expect(html).toContain(article.direct_answer);
    expect(html).toContain(article.author);
    expect(html).toContain('<time dateTime="2026-12-01T00:00:00Z">1 Dec 2026</time>');
    expect(html).toContain('aria-label="Filter by topic"');
    expect(html).toContain('aria-pressed="true"');
  });
  it("keeps unpublished drafts private even if accidentally supplied", () => {
    const html = renderToStaticMarkup(createElement(ContentHubView, { posts: [{ ...article, title: "Secret draft", status: "draft" }] }));
    expect(html).not.toContain("Secret draft");
    expect(html).toContain("No articles are published yet");
  });
  it("always offers real buying resources without inventing posts", () => {
    const html = renderToStaticMarkup(createElement(ContentHubView, { posts: [] }));
    for (const resource of CONTENT_RESOURCES) expect(html).toContain(`href="${resource.to}"`);
    expect(html).not.toContain('href="/guides/buyer-checklist"');
  });
});
