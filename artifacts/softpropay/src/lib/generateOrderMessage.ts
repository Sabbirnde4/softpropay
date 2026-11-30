import { siteConfig } from "@/config/siteConfig";
import type { CartItem, CustomerInfo } from "@/types";
import { formatCurrency } from "./formatCurrency";

export interface OrderMessageInput {
  items: CartItem[];
  customer?: Partial<CustomerInfo>;
  orderReference: string;
  total: number;
  subtotal?: number;
  discount?: number;
  couponCode?: string;
  deliveryMethod?: string;
}

export function buildOrderMessage({
  items,
  customer,
  orderReference,
  total,
  subtotal,
  discount,
  couponCode,
  deliveryMethod,
}: OrderMessageInput) {
  const L: string[] = [];
  L.push(`🛒 *New Order — ${siteConfig.businessName}*`);
  L.push(`Ref: *${orderReference}*`);
  L.push("────────────────────");
  L.push("*Items*");
  items.forEach((it, idx) => {
    const n = items.length > 1 ? `${idx + 1}. ` : "• ";
    L.push(`${n}${it.title} — ${it.packageName} (${it.duration})`);
    L.push(`   Qty: ${it.quantity}  •  ${formatCurrency(it.price * it.quantity)}`);
  });
  L.push("────────────────────");
  if (subtotal != null) L.push(`Subtotal: ${formatCurrency(subtotal)}`);
  if (discount && discount > 0)
    L.push(`Discount${couponCode ? ` (${couponCode})` : ""}: -${formatCurrency(discount)}`);
  L.push(`*Total: ${formatCurrency(total)}*`);
  L.push("────────────────────");
  L.push("*Customer*");
  if (customer?.fullName) L.push(`👤 ${customer.fullName}`);
  if (customer?.phone) L.push(`📱 ${customer.phone}`);
  if (customer?.email) L.push(`✉️ ${customer.email}`);
  L.push(`📦 Delivery: ${deliveryMethod ?? customer?.deliveryMethod ?? "WhatsApp"}`);
  if (customer?.note) L.push(`📝 Note: ${customer.note}`);
  L.push("");
  L.push("Please share the *Send Money* payment details. Thank you! 🙏");
  return L.join("\n");
}

export function buildPaymentProofMessage(input: {
  orderReference: string;
  paymentMethod: string;
  amount: number;
  transactionId: string;
  senderNumber: string;
}) {
  return [
    `✅ *Payment Sent — ${siteConfig.businessName}*`,
    `Ref: *${input.orderReference}*`,
    "────────────────────",
    `💳 Method: ${input.paymentMethod}`,
    `💰 Amount: ${formatCurrency(input.amount)}`,
    `🔢 TrxID: ${input.transactionId}`,
    `📱 Sender: ${input.senderNumber}`,
    "",
    "Screenshot attached below for verification 📎",
  ].join("\n");
}

export function buildQuickInquiryMessage(productTitle?: string) {
  if (productTitle) {
    return `Hi ${siteConfig.businessName} 👋\n\nI'm interested in *${productTitle}*. Could you share available packages and prices?`;
  }
  return `Hi ${siteConfig.businessName} 👋\n\nI'd like to know more about your products. Can you help?`;
}

export function buildSupportMessage(orderReference?: string) {
  const L = [`Hi ${siteConfig.businessName} 👋`, ""];
  if (orderReference) L.push(`I need help with order *${orderReference}*.`);
  else L.push("I need some help, please.");
  return L.join("\n");
}

export function whatsappLink(message: string, phone = siteConfig.whatsappNumber) {
  const clean = String(phone).replace(/[^\d]/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export function telegramLink(message: string, username = siteConfig.telegramUsername) {
  return `https://t.me/${username}?text=${encodeURIComponent(message)}`;
}
