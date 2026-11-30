import type { Post } from "@/lib/posts";

export const CONTENT_TITLE = "Digital Service Content & Buying Guides — SoftProPay";
export const CONTENT_DESCRIPTION = "Explore SoftProPay guides on AI subscriptions, software licenses and digital services. Compare packages and learn how to order and pay in Bangladesh.";

// Existing, publicly accessible resources; these are not generated blog posts.
export const CONTENT_RESOURCES = [
  { to: "/subscription-pricing-bd", title: "Compare subscription prices", description: "Review current package prices, durations and buying considerations in BDT." },
  { to: "/how-to-order", title: "How to buy digital products", description: "Follow the steps for ordering through WhatsApp or Telegram." },
  { to: "/payment-guide", title: "Understand local payments", description: "Read the bKash, Nagad and Rocket payment instructions before ordering." },
  { to: "/faq", title: "Questions before you buy", description: "Find answers about ordering, delivery and getting support." },
] as const;

export function filterContentPosts(posts: Post[], topic = "", query = "") {
  const term = query.trim().toLowerCase();
  return posts.filter((post) => post.status === "published" &&
    (!topic || post.topic.trim() === topic) &&
    (!term || [post.title, post.topic, post.question, post.direct_answer, post.meta_description].join(" ").toLowerCase().includes(term)));
}
