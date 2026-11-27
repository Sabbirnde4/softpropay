import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingBag, PackageCheck, MessageCircle, Wallet, CreditCard, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canonicalUrl, getPageGraph, jsonLdScript, ENTITY_IDS } from "@/lib/schema";

const steps = [
  { icon: ShoppingBag, title: "Select a product", desc: "Browse our catalog of authorized digital products and choose one." },
  { icon: PackageCheck, title: "Choose a package", desc: "Pick the plan or duration that fits you best." },
  { icon: MessageCircle, title: "Send order on WhatsApp or Telegram", desc: "Click Order and a pre-filled message opens with your order details." },
  { icon: Wallet, title: "Receive Send Money instructions", desc: "We reply with the Send Money number and exact amount." },
  { icon: CreditCard, title: "Submit Transaction ID and screenshot", desc: "Send the Transaction ID and payment screenshot for verification." },
  { icon: CheckCircle2, title: "Receive your digital product", desc: "After verification, we deliver via WhatsApp, Telegram or email." },
];

export const Route = createFileRoute("/how-to-order")({
  head: () => {
    const url = canonicalUrl("/how-to-order");
    const title = "How to Order — Step-by-Step Guide | SoftProPay";
    const description =
      "Order digital products from SoftProPay in 6 steps: pick a product, message us, pay via bKash/Nagad/Rocket Send Money, get instant delivery.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [jsonLdScript([
          ...getPageGraph("/how-to-order", title, description, "WebPage", `${url}#how-to`),
          {
            "@type": "HowTo",
            "@id": `${url}#how-to`,
            name: "How to order digital products from SoftProPay",
            description,
            publisher: { "@id": ENTITY_IDS.store },
            mainEntityOfPage: { "@id": `${url}#webpage` },
            step: steps.map((s, i) => ({
              "@type": "HowToStep",
              position: i + 1,
              name: s.title,
              text: s.desc,
              url: `${url}#step-${i + 1}`,
            })),
          },
      ])],
    };
  },
  component: HowToOrderPage,
});

function HowToOrderPage() {
  return (
    <div className="container-page py-8">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-xl font-bold sm:text-2xl md:text-3xl">How ordering works</h1>
        <p className="mt-2 text-sm text-muted-foreground">A simple 6-step process, fully guided over WhatsApp or Telegram.</p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((s, i) => (
          <div key={s.title} id={`step-${i + 1}`} className="rounded-2xl border bg-card p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground"><s.icon className="h-5 w-5" /></div>
              <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Step {i + 1}</div>
            </div>
            <div className="mt-3 font-semibold">{s.title}</div>
            <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link to="/products"><Button size="lg">Browse products</Button></Link>
      </div>
    </div>
  );
}
