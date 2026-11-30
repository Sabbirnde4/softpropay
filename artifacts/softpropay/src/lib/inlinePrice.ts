export type PriceTarget =
  | { kind: "package"; packageId: string }
  | { kind: "product" };

/** Storefront price = cheapest package when packages exist, else the product's starting price. */
export function getPriceTarget(packages: { id: string; price: number | string }[] | null | undefined): PriceTarget {
  if (!packages || packages.length === 0) return { kind: "product" };
  const cheapest = [...packages].sort((a, b) => Number(a.price) - Number(b.price))[0]!;
  return { kind: "package", packageId: cheapest.id };
}

export function parsePriceInput(raw: string): number | null {
  if (raw.trim() === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export type Availability = "in_stock" | "limited" | "out_of_stock";

/** Switch ON = available (in_stock), OFF = out_of_stock. */
export function nextAvailability(checked: boolean): Availability {
  return checked ? "in_stock" : "out_of_stock";
}

export function isAvailable(a: string | null | undefined): boolean {
  return a !== "out_of_stock";
}
