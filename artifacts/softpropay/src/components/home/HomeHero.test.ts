import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { HomeHero } from "./HomeHero";
import { siteConfig } from "@/config/siteConfig";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, search, children, ...props }: { to: string; search?: { category: string }; children: ReactNode }) =>
    createElement("a", { ...props, href: search ? `${to}?category=${search.category}` : to }, children),
}));

describe("home hero navigation", () => {
  it("preserves ordering, community links and a single main heading", () => {
    const html = renderToStaticMarkup(createElement(HomeHero, { categories: [], products: [] }));
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toContain('href="/products"');
    expect(html).toContain(`href="https://wa.me/${siteConfig.whatsappNumber}"`);
    expect(html).toContain(`href="https://t.me/${siteConfig.telegramUsername}"`);
    expect(html).toContain(siteConfig.whatsappGroupUrl.replace(/&/g, "&amp;"));
    expect(html).toContain(siteConfig.telegramGroupUrl);
    expect(html).not.toContain("<button");
  });

  it("renders real category destinations rather than placeholder links", () => {
    const html = renderToStaticMarkup(createElement(HomeHero, {
      categories: [{ id: "software", slug: "software", name: "Software Licenses", description: "", icon: "KeyRound" }],
      products: [],
    }));
    expect(html).toContain('href="/products?category=software"');
    expect(html).toContain("Software Licenses");
    expect(html).not.toContain("animate-pulse");
  });

  it("only shows loading placeholders while categories are actually loading", () => {
    const waiting = renderToStaticMarkup(createElement(HomeHero, { categories: [], products: [], categoriesLoading: true }));
    const empty = renderToStaticMarkup(createElement(HomeHero, { categories: [], products: [], categoriesLoading: false }));
    expect(waiting).toContain("animate-pulse");
    expect(empty).not.toContain("animate-pulse");
    expect(empty).toContain("Browse all products to explore");
  });
});
