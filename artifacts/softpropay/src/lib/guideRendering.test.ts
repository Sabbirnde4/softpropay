import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RichDescription } from "@/components/shared/RichDescription";

describe("guide content rendering", () => {
  it("renders actual tables, source links and logical guide headings", () => {
    const html = renderToStaticMarkup(createElement(RichDescription, {
      topLevelHeadings: true,
      text: "## Packages\n\n| Package | Price |\n| --- | --- |\n| Monthly | BDT 150 |\n\n### Source\n[Product](https://www.softpropay.com/products/sample)\n\n<!-- catalog-version:catalog-abcdef-123 -->",
    }));
    expect(html).toContain("<h2");
    expect(html).toContain("<h3");
    expect(html).toContain("<table");
    expect(html).toContain('scope="col"');
    expect(html).toContain("<td");
    expect(html).toContain('href="https://www.softpropay.com/products/sample"');
    expect(html).not.toContain("catalog-version");
  });

  it("does not execute stored HTML or unsafe markdown URLs", () => {
    const html = renderToStaticMarkup(createElement(RichDescription, {
      text: '<script>alert(1)</script>\n[bad](javascript:alert)\n[bad](//evil.example)',
    }));
    expect(html).not.toContain("<script");
    expect(html).not.toContain("href=");
  });
});
