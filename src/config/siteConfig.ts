export const siteConfig = {
  businessName: "SoftProPay",
  tagline: "Premium Digital Products, Delivered with Trusted Support",
  description:
    "Order software licenses, AI subscriptions, courses and digital services through WhatsApp or Telegram with secure Send Money payment and reliable support.",
  supportEmail: "support@softpropay.com",
  whatsappNumber: "8801734222467",
  whatsappDisplayNumber: "+880 1734-222467",
  telegramUsername: "Sabbirnde",
  telegramDisplayName: "@Sabbirnde",
  whatsappGroupUrl: "https://chat.whatsapp.com/LiQ2xTlhSufLAVDw7l7wJZ?s=cl&p=a&ilr=1",
  telegramGroupUrl: "https://t.me/+5vwtKziDPchkZDc1",
  businessHours: "Daily · 10:00 AM – 11:00 PM (GMT+6)",
  averageResponseTime: "Usually within 15 minutes",
  defaultCurrency: "BDT",
  currencySymbol: "৳",
  socials: {
    facebook: "https://facebook.com/",
    instagram: "https://instagram.com/",
  },
  // Analytics — leave empty strings to disable. Populate to enable tracking.
  // GA4: "G-XXXXXXXXXX"   |   Meta Pixel: numeric string, e.g. "1234567890"
  analytics: {
    ga4MeasurementId: "",
    metaPixelId: "",
  },
} as const;

export type SiteConfig = typeof siteConfig;
