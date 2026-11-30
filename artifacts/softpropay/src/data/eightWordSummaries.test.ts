import { describe, expect, it } from "vitest";
import { eightWordSummaries, countSummaryWords, getSummaryChanges } from "./eightWordSummaries";

describe("eight-word product summaries", () => {
  it("provides exactly eight words for every current product", () => {
    expect(Object.keys(eightWordSummaries)).toHaveLength(45);
    for (const [id, summary] of Object.entries(eightWordSummaries)) {
      expect(id).toMatch(/^[a-f0-9-]{36}$/);
      expect(countSummaryWords(summary), summary).toBe(8);
    }
  });

  it("only proposes changes for known products needing a different summary", () => {
    const [id, summary] = Object.entries(eightWordSummaries)[0];
    expect(getSummaryChanges([{ id, title: "Sample", short_description: "Old summary" }])).toEqual([
      { id, title: "Sample", before: "Old summary", after: summary },
    ]);
    expect(getSummaryChanges([{ id, title: "Sample", short_description: summary }])).toEqual([]);
    expect(getSummaryChanges([{ id: "new-product", title: "New", short_description: "" }])).toEqual([]);
  });

  it("preserves null summaries for optimistic database comparison", () => {
    const id = Object.keys(eightWordSummaries)[0];
    expect(getSummaryChanges([{ id, title: "Sample", short_description: null }])[0].before).toBeNull();
  });
});
