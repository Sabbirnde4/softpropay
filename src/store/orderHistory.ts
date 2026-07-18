import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/store/cart";

export type OrderStatus =
  | "received"
  | "payment_sent"
  | "processing"
  | "delivered";

export interface SavedOrder {
  ref: string;
  createdAt: number;
  updatedAt: number;
  status: OrderStatus;
  total: number;
  subtotal: number;
  discount: number;
  coupon?: string | null;
  channel: "whatsapp" | "telegram";
  customer: {
    fullName: string;
    phone: string;
    email?: string;
  };
  items: CartItem[];
  reviewed?: boolean;
  reviewPromptedAt?: number;
}

interface OrderHistoryState {
  orders: Record<string, SavedOrder>;
  save: (order: Omit<SavedOrder, "createdAt" | "updatedAt" | "status"> & { status?: OrderStatus }) => void;
  setStatus: (ref: string, status: OrderStatus) => void;
  markReviewed: (ref: string) => void;
  markPrompted: (ref: string) => void;
  get: (ref: string) => SavedOrder | undefined;
}

export const useOrderHistory = create<OrderHistoryState>()(
  persist(
    (set, get) => ({
      orders: {},
      save: (order) =>
        set((s) => {
          const now = Date.now();
          const existing = s.orders[order.ref];
          return {
            orders: {
              ...s.orders,
              [order.ref]: {
                ...order,
                status: order.status ?? existing?.status ?? "received",
                createdAt: existing?.createdAt ?? now,
                updatedAt: now,
              },
            },
          };
        }),
      setStatus: (ref, status) =>
        set((s) => {
          const o = s.orders[ref];
          if (!o) return s;
          return { orders: { ...s.orders, [ref]: { ...o, status, updatedAt: Date.now() } } };
        }),
      markReviewed: (ref) =>
        set((s) => {
          const o = s.orders[ref];
          if (!o) return s;
          return { orders: { ...s.orders, [ref]: { ...o, reviewed: true } } };
        }),
      markPrompted: (ref) =>
        set((s) => {
          const o = s.orders[ref];
          if (!o) return s;
          return { orders: { ...s.orders, [ref]: { ...o, reviewPromptedAt: Date.now() } } };
        }),
      get: (ref) => get().orders[ref],
    }),
    { name: "dgs-order-history" },
  ),
);

export const ORDER_STEPS: { key: OrderStatus; label: string; hint: string }[] = [
  { key: "received", label: "Order received", hint: "We got your request" },
  { key: "payment_sent", label: "Payment sent", hint: "Awaiting verification" },
  { key: "processing", label: "Processing", hint: "Preparing your product" },
  { key: "delivered", label: "Delivered", hint: "Sent to your channel" },
];

export function statusIndex(s: OrderStatus): number {
  return ORDER_STEPS.findIndex((x) => x.key === s);
}
