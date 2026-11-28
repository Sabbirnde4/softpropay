import { describe, it, expect } from "vitest";
import { getPriceTarget, parsePriceInput } from "@/lib/inlinePrice";

describe("inline price", () => {
  it("targets the cheapest package when packages exist", () => {
    expect(getPriceTarget([{ id: "a", price: 500 }, { id: "b", price: "300" }])).toEqual({ kind: "package", packageId: "b" });
  });
  it("targets the product when there are no packages", () => {
    expect(getPriceTarget([])).toEqual({ kind: "product" });
  });
  it("rejects empty, negative and non-numeric input", () => {
    expect(parsePriceInput("")).toBeNull();
    expect(parsePriceInput("-5")).toBeNull();
    expect(parsePriceInput("abc")).toBeNull();
    expect(parsePriceInput("250")).toBe(250);
  });
});
