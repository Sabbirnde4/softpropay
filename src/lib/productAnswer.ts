import type { Product } from "@/types";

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