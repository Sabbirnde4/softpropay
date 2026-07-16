import type { ProductCategory } from "@/types";

export const categories: ProductCategory[] = [
  { id: "1", slug: "ai-subscriptions", name: "AI Subscriptions", description: "ChatGPT, Claude and more", icon: "Sparkles" },
  { id: "2", slug: "software-licenses", name: "Software Licenses", description: "Windows, Office, Antivirus", icon: "KeyRound" },
  { id: "3", slug: "learning", name: "Learning & Courses", description: "Coursera and education plans", icon: "GraduationCap" },
  { id: "4", slug: "design-productivity", name: "Design & Productivity", description: "Canva, Adobe, Grammarly", icon: "Palette" },
  { id: "5", slug: "developer-tools", name: "Developer Tools", description: "Copilot, JetBrains and more", icon: "Code2" },
  { id: "6", slug: "cloud-storage", name: "Cloud & Storage", description: "Cloud storage packages", icon: "Cloud" },
];
