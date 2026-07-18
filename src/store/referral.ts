import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ReferralState {
  myCode: string;
  referredBy: string | null;
  setReferredBy: (code: string) => void;
  ensureCode: () => string;
}

function genCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "DGS";
  for (let i = 0; i < 5; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

export const useReferral = create<ReferralState>()(
  persist(
    (set, get) => ({
      myCode: "",
      referredBy: null,
      setReferredBy: (code) => set({ referredBy: code.trim().toUpperCase() }),
      ensureCode: () => {
        const cur = get().myCode;
        if (cur) return cur;
        const code = genCode();
        set({ myCode: code });
        return code;
      },
    }),
    { name: "dgs-referral" },
  ),
);

export const REFERRAL_REWARD = 100; // BDT for both parties
