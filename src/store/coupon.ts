import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Coupon {
  code: string;
  /** Percent off (0-100) */
  percentOff: number;
  /** Optional cap on discount in BDT */
  maxDiscount?: number;
  /** Human label shown in UI */
  label: string;
}

export const WELCOME_COUPON: Coupon = {
  code: "WELCOME10",
  percentOff: 10,
  maxDiscount: 300,
  label: "First-order 10% off",
};

interface CouponState {
  applied: Coupon | null;
  bannerDismissed: boolean;
  used: boolean;
  apply: (c: Coupon) => void;
  remove: () => void;
  dismissBanner: () => void;
  markUsed: () => void;
}

export const useCoupon = create<CouponState>()(
  persist(
    (set) => ({
      applied: null,
      bannerDismissed: false,
      used: false,
      apply: (c) => set({ applied: c, bannerDismissed: true }),
      remove: () => set({ applied: null }),
      dismissBanner: () => set({ bannerDismissed: true }),
      markUsed: () => set({ used: true, applied: null }),
    }),
    { name: "dgs-coupon" },
  ),
);

export function computeDiscount(subtotal: number, coupon: Coupon | null): number {
  if (!coupon || subtotal <= 0) return 0;
  const raw = Math.round((subtotal * coupon.percentOff) / 100);
  return coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
}
