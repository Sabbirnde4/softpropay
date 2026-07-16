import { siteConfig } from "@/config/siteConfig";

export function formatCurrency(amount: number, currency = siteConfig.currencySymbol) {
  return `${currency}${amount.toLocaleString("en-US")}`;
}

export function generateOrderReference() {
  const n = Math.floor(10000 + Math.random() * 90000);
  return `DGS-${n}`;
}
