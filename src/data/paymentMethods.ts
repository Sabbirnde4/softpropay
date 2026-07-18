import type { PaymentMethod } from "@/types";
import bkashLogo from "@/assets/bkash.png.asset.json";
import nagadLogo from "@/assets/nagad.png.asset.json";
import rocketLogo from "@/assets/rocket.png.asset.json";

export const paymentMethods: PaymentMethod[] = [
  {
    id: "bkash",
    name: "bKash Send Money",
    type: "bkash",
    number: "01734222467",
    accountType: "Personal",
    accountHolder: "DigitalStore BD",
    color: "#E2136E",
    logo: bkashLogo.url,
    isActive: true,
    instructions: [
      "Open your bKash app and choose Send Money (not Cash Out).",
      "Enter the number shown above exactly.",
      "Enter the exact amount shown for your order.",
      "Complete the transaction and copy the Transaction ID.",
      "Send the Transaction ID and screenshot on WhatsApp or Telegram.",
    ],
  },
  {
    id: "nagad",
    name: "Nagad Send Money",
    type: "nagad",
    number: "01734222467",
    accountType: "Personal",
    accountHolder: "DigitalStore BD",
    color: "#EB6C1A",
    logo: nagadLogo.url,
    isActive: true,
    instructions: [
      "Open Nagad app and select Send Money.",
      "Enter the number shown above.",
      "Enter the exact order amount.",
      "Copy the Transaction ID after successful payment.",
      "Share the Transaction ID and screenshot with us.",
    ],
  },
  {
    id: "rocket",
    name: "Rocket Send Money",
    type: "rocket",
    number: "01734222467",
    accountType: "Personal",
    accountHolder: "DigitalStore BD",
    color: "#8B2F8E",
    logo: rocketLogo.url,
    isActive: true,
    instructions: [
      "Open Rocket app or dial the USSD code.",
      "Choose Send Money.",
      "Enter the number and amount exactly as shown.",
      "Save the Transaction ID.",
      "Share your Transaction ID and screenshot for verification.",
    ],
  },
];
