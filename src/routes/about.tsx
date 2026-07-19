import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, MessageCircle, Wallet, PackageCheck } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => {
    const url = "https://dpbd.lovable.app/about";
    const title = "About DigitalProduct BD — Trusted Digital Store in Bangladesh";
    const description = "Learn how DigitalProduct BD delivers authorized software, AI subscriptions and courses to customers across Bangladesh with instant support.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: AboutPage,
});

const commitments = [
  { icon: ShieldCheck, title: "Authentic products only", desc: "We only offer authorized licenses, official subscription assistance, and legitimate digital services." },
  { icon: MessageCircle, title: "Direct human support", desc: "Real people help you on WhatsApp and Telegram — before and after your order." },
  { icon: Wallet, title: "Manual payment verification", desc: "Every Send Money payment is verified manually to protect both sides." },
  { icon: PackageCheck, title: "Reliable delivery", desc: "Fast digital delivery via WhatsApp, Telegram or email with clear activation steps." },
];

function AboutPage() {
  return (
    <div className="container-page py-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-xl font-bold sm:text-2xl md:text-3xl">About DigitalStore BD</h1>
        <p className="mt-3 text-muted-foreground">
          DigitalStore BD is a digital product storefront focused on authorized subscriptions, licenses and setup
          services. Our mission is to make premium digital products accessible to customers in Bangladesh and
          internationally, without compromising on authenticity or support.
        </p>
        <p className="mt-3 text-muted-foreground">
          We believe buying digital products should be simple and human. That's why our entire ordering, payment and
          delivery process happens through WhatsApp and Telegram — with real people helping at every step.
        </p>

        <h2 className="mt-8 text-xl font-bold">Our commitments</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {commitments.map((c) => (
            <div key={c.title} className="rounded-2xl border bg-card p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground"><c.icon className="h-5 w-5" /></div>
                <div className="font-semibold">{c.title}</div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{c.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
