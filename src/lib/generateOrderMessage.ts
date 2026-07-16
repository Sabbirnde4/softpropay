import { siteConfig } from "@/config/siteConfig";
import type { CartItem, CustomerInfo } from "@/types";
import { formatCurrency } from "./formatCurrency";

export interface OrderMessageInput {
  items: CartItem[];
  customer?: Partial<CustomerInfo>;
  orderReference: string;
  total: number;
  deliveryMethod?: string;
}

export function buildOrderMessage({ items, customer, orderReference, total, deliveryMethod }: OrderMessageInput) {
  const lines: string[] = [];
  lines.push("Hello, I would like to place an order.");
  lines.push("");
  items.forEach((it, idx) => {
    lines.push(`${items.length > 1 ? `${idx + 1}. ` : ""}Product: ${it.title}`);
    lines.push(`   Package: ${it.packageName} (${it.duration})`);
    lines.push(`   Quantity: ${it.quantity}`);
    lines.push(`   Price: ${formatCurrency(it.price * it.quantity)}`);
    lines.push("");
  });
  lines.push(`Total: ${formatCurrency(total)}`);
  lines.push(`Delivery Method: ${deliveryMethod ?? customer?.deliveryMethod ?? "WhatsApp"}`);
  if (customer?.fullName) lines.push(`Customer Name: ${customer.fullName}`);
  if (customer?.email) lines.push(`Customer Email: ${customer.email}`);
  if (customer?.phone) lines.push(`Customer Phone: ${customer.phone}`);
  if (customer?.note) lines.push(`Note: ${customer.note}`);
  lines.push(`Order Reference: ${orderReference}`);
  lines.push("");
  lines.push("Please send me the Send Money payment instructions.");
  return lines.join("\n");
}

export function buildPaymentProofMessage(input: {
  orderReference: string;
  paymentMethod: string;
  amount: number;
  transactionId: string;
  senderNumber: string;
}) {
  return [
    "Hello, I have completed the payment.",
    "",
    `Order Reference: ${input.orderReference}`,
    `Payment Method: ${input.paymentMethod}`,
    `Amount: ${formatCurrency(input.amount)}`,
    `Transaction ID: ${input.transactionId}`,
    `Sender Number: ${input.senderNumber}`,
    "",
    "I am attaching the payment screenshot for verification.",
  ].join("\n");
}

export function whatsappLink(message: string, phone = siteConfig.whatsappNumber) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function telegramLink(message: string, username = siteConfig.telegramUsername) {
  return `https://t.me/${username}?text=${encodeURIComponent(message)}`;
}
