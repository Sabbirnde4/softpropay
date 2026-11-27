import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { faqs } from "@/data/faqs";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Search } from "lucide-react";
import { canonicalUrl, getPageGraph, jsonLdScript } from "@/lib/schema";

export const Route = createFileRoute("/faq")({
  head: () => {
    const url = canonicalUrl("/faq");
    const title = "FAQ — Ordering, Payment & Delivery | SoftProPay";
    const description = "Answers about ordering, bKash/Nagad/Rocket payment, digital delivery times, refunds and warranty from SoftProPay.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [jsonLdScript(getPageGraph("/faq", title, description, "FAQPage").map((page) => ({
          ...page,
          mainEntity: faqs.slice(0, 20).map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        })))],
    };
  },
  component: FAQPage,
});

function FAQPage() {
  const [q, setQ] = useState("");
  const grouped = useMemo(() => {
    const filtered = q ? faqs.filter((f) => (f.question + " " + f.answer + " " + f.category).toLowerCase().includes(q.toLowerCase())) : faqs;
    const map: Record<string, typeof faqs> = {};
    filtered.forEach((f) => { (map[f.category] ??= []).push(f); });
    return map;
  }, [q]);

  return (
    <div className="container-page py-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-xl font-bold sm:text-2xl md:text-3xl">Frequently asked questions</h1>
        <p className="mt-1 text-sm text-muted-foreground">Search common questions about ordering, payment and delivery.</p>
        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search FAQs…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>

        <div className="mt-6 space-y-6">
          {Object.entries(grouped).map(([cat, list]) => (
            <div key={cat}>
              <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">{cat}</h2>
              <div className="rounded-2xl border bg-card p-2 sm:p-4">
                <Accordion type="single" collapsible>
                  {list.map((f) => (
                    <AccordionItem key={f.id} value={f.id}>
                      <AccordionTrigger className="text-left">{f.question}</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">{f.answer}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </div>
          ))}
          {Object.keys(grouped).length === 0 && (
            <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">No results for "{q}"</div>
          )}
        </div>
      </div>
    </div>
  );
}
