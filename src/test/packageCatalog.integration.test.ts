import { describe, expect, it } from "vitest";

// Live catalog regression: run with the Cloud URL and publishable key available.
const url = process.env["SUPABASE_URL"];
const key = process.env["SUPABASE_PUBLISHABLE_KEY"];

describe("verified package catalog", () => {
  it.skipIf(!url || !key)("keeps JetBrains access until August 2027 instead of a rolling year", async () => {
    if (!url || !key) throw new Error("Public catalog configuration is required");
    const response = await fetch(
      `${url}/rest/v1/products?slug=eq.JETBRAINS&select=title,short_description,description,product_packages(duration,price)`,
      { headers: { apikey: key } },
    );
    expect(response.ok).toBe(true);
    const rows: unknown = await response.json();
    expect(rows).toEqual([
      expect.objectContaining({
        title: "JetBrains — Access Until August 2027",
        short_description: expect.stringContaining("Access until August 2027"),
        description: expect.stringContaining("Expiry: August 2027"),
        product_packages: [{ duration: "Until August 2027", price: 1199 }],
      }),
    ]);
    expect(JSON.stringify(rows)).not.toMatch(/12 months?|1 year|one year/i);
  });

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