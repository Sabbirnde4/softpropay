import type { Product } from "@/types";

export const formatProductPrice = (price: number, currency: string) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: currency || "BDT", maximumFractionDigits: 2 }).format(price);

/** One factual answer shared by visible content, metadata and the crawler guide. */
export function getProductSummary(product: Product): string {
  const { cheapestPackage } = getProductAnswerFacts(product);
  return [
    product.shortDescription.trim(),
    cheapestPackage
      ? `${product.title} starts at ${formatProductPrice(cheapestPackage.price, product.currency)} on SoftProPay for ${cheapestPackage.name}${cheapestPackage.duration.trim() ? ` (${cheapestPackage.duration.trim()})` : ""}.`
      : `${product.title} is listed on SoftProPay; contact support for package pricing.`,
    product.availability === "out_of_stock" ? "Currently out of stock."
      : product.availability === "limited" ? "Limited availability." : "Available to order.",
  ].filter(Boolean).join(" ");
}

export function getProductAnswerFacts(product: Product) {
  const cheapestPackage = product.packages
    .filter((pkg) => Number.isFinite(pkg.price) && pkg.price >= 0)
    .reduce<Product["packages"][number] | undefined>(
      (cheapest, pkg) => !cheapest || pkg.price < cheapest.price ? pkg : cheapest,
      undefined,
    );

  return {
    cheapestPackage,
    available: product.availability !== "out_of_stock",
    details: [
      { label: "Delivery time", value: product.deliveryTime.trim() },
      { label: "Delivery method", value: product.deliveryMethod.filter((method) => method.trim()).join(", ") },
      { label: "Devices", value: product.supportedDevices.filter((device) => device.trim()).join(", ") },
      { label: "Region", value: product.region.trim() },
      { label: "License", value: product.licenseType.trim() },
    ].filter((detail) => detail.value),
  };
}