import { createFileRoute } from "@tanstack/react-router";
import { paymentMethods } from "@/data/paymentMethods";
import { CopyButton } from "@/components/shared/CopyButton";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { canonicalUrl, getPageGraph, jsonLdScript } from "@/lib/schema";

export const Route = createFileRoute("/payment-guide")({
  head: () => {
    const url = canonicalUrl("/payment-guide");
    const title = "bKash, Nagad & Rocket Payment Guide | SoftProPay";
    const description =
      "Step-by-step Send Money payment guide for SoftProPay orders. Pay safely with bKash, Nagad or Rocket, then share your Transaction ID for fast verification and delivery.";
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
      scripts: [jsonLdScript(getPageGraph("/payment-guide", title, description))],
    };
  },
  component: PaymentGuide,
});

function PaymentGuide() {
  return (
    <div className="container-page py-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-xl font-bold sm:text-2xl md:text-3xl">Send Money Payment Guide</h1>
        <p className="mt-1 text-sm text-muted-foreground">All payments are completed manually through Send Money and verified before delivery.</p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
            <p><strong>Do not use Cash Out.</strong> Please use <strong>Send Money</strong> only.</p>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            <p>Orders are processed after manual payment verification.</p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {paymentMethods.map((m) => (
            <div key={m.id} className="rounded-2xl border bg-card p-5">
              <div className="flex items-center gap-3">
                {m.logo ? (
                  <img src={m.logo} alt={m.name} className="h-10 w-10 rounded-md object-contain bg-white p-1 border" />
                ) : (
                  <span className="grid h-10 w-10 place-items-center rounded-md text-white text-sm font-bold" style={{ backgroundColor: m.color }}>{m.name.charAt(0)}</span>
                )}
                <div>
                  <div className="font-semibold">{m.name}</div>
                  <div className="text-xs text-muted-foreground">{m.accountType} · {m.accountHolder}</div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-lg border bg-muted/40 p-3">
                <div><div className="text-xs text-muted-foreground">Send Money number</div><div className="font-mono text-base font-bold">{m.number}</div></div>
                <CopyButton value={m.number} label="Copy" />
              </div>
              <ol className="mt-3 list-inside list-decimal space-y-1 text-sm text-muted-foreground">
                {m.instructions.map((i) => <li key={i}>{i}</li>)}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
