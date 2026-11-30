import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProductLogo } from "@/components/product/ProductLogo";
import { resolveProductImage } from "./productImages";

const legacy = "/__l5e/assets-v1/cbb31d04-074c-4134-a112-d4a84b181420/claude-brand.jpg";

describe("Claude product image repair", () => {
  it("replaces the old host asset with a bundled image", () => {
    const resolved = resolveProductImage(legacy);
    expect(resolved).toContain("claude-brand.png");
    expect(resolved).not.toContain("/__l5e/");
    expect(resolveProductImage(resolved)).toBe(resolved);
  });

  it("preserves newer uploads and unrelated logos", () => {
    for (const logo of ["https://example.com/new-claude.png", "/assets/another.png", "📦"]) {
      expect(resolveProductImage(logo)).toBe(logo);
    }
  });

  it("renders the repaired image, including every responsive source candidate", () => {
    const html = renderToStaticMarkup(createElement(ProductLogo, { logo: legacy, alt: "Claude Team", width: 600 }));
    expect(html).toContain("claude-brand.png");
    expect(html).toContain('alt="Claude Team"');
    expect(html).not.toContain("/__l5e/");
  });
});
