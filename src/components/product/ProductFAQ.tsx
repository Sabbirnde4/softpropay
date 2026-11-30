import { HelpCircle } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { ProductFaq } from "@/lib/productFaqs";

export function ProductFAQ({ faqs }: { faqs: ProductFaq[] }) {
  if (!faqs.length) return null;
  return (
    <section className="border-t border-border py-8" aria-labelledby="product-faq-heading">
      <div className="mb-3 flex items-center gap-2">
        <HelpCircle className="h-5 w-5 text-primary" />
        <h2 id="product-faq-heading" className="text-xl font-bold">Frequently asked questions</h2>
      </div>
      <Accordion type="multiple" defaultValue={faqs.map((_, i) => `faq-${i}`)} className="w-full">
        {faqs.map((f, i) => (
          <AccordionItem key={f.question} value={`faq-${i}`}>
            <AccordionTrigger className="text-left text-sm font-semibold">{f.question}</AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground">{f.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
