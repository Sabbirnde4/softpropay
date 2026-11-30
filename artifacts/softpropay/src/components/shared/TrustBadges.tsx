import { ShieldCheck, Zap, HeadphonesIcon, Wallet, Repeat, MessageCircle } from "lucide-react";

const badges = [
  { icon: ShieldCheck, label: "Verified Products" },
  { icon: MessageCircle, label: "WhatsApp & Telegram Support" },
  { icon: Wallet, label: "Send Money Payment" },
  { icon: Zap, label: "Fast Digital Delivery" },
  { icon: HeadphonesIcon, label: "Customer Assistance" },
  { icon: Repeat, label: "Replacement Support" },
];

export function TrustBadges() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {badges.map((b) => (
        <div key={b.label} className="flex items-center gap-2 rounded-lg border bg-card px-3 py-3 text-xs font-medium">
          <b.icon className="h-4 w-4 shrink-0 text-primary" />
          <span className="truncate">{b.label}</span>
        </div>
      ))}
    </div>
  );
}
