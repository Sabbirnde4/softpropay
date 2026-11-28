import { describe, expect, it } from "vitest";

// Live catalog regression: run with the Cloud URL and publishable key available.
const url = process.env["SUPABASE_URL"];
const key = process.env["SUPABASE_PUBLISHABLE_KEY"];

describe("verified package catalog", () => {
  it.skipIf(!url || !key)("keeps CapCut's exact 30-day term and ৳360 package total", async () => {
    if (!url || !key) throw new Error("Public catalog configuration is required");
    const response = await fetch(
      `${url}/rest/v1/product_packages?id=eq.515afb6e-85ba-4632-94f5-81a9818a4c69&select=duration,price`,
      { headers: { apikey: key } },
    );
    expect(response.ok).toBe(true);
    const rows: unknown = await response.json();
    expect(rows).toEqual([{ duration: "30 days", price: 360 }]);
  });
});