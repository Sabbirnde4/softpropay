import { HelpCircle } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function ProductFAQ({ productTitle }: { productTitle: string }) {
  return (
    <section className="mt-6 rounded-2xl border bg-card p-6">
      <div className="mb-3 flex items-center gap-2">
        <HelpCircle className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-bold">Frequently asked questions</h2>
      </div>
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="faq-delivery">
          <AccordionTrigger className="text-left text-sm font-semibold">How fast is delivery?</AccordionTrigger>
          <AccordionContent className="text-sm text-muted-foreground">
            Most orders are delivered within 5–10 minutes to your WhatsApp or email after payment
            confirmation. During off-hours (2 AM–8 AM BDT) it may take up to 30 minutes.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="faq-original">
          <AccordionTrigger className="text-left text-sm font-semibold">Is this original / genuine?</AccordionTrigger>
          <AccordionContent className="text-sm text-muted-foreground">
            Yes. {productTitle} is 100% original, sourced through authorized channels. You get full
            access to features, updates, and support just like buying directly from the provider.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="faq-stops">
          <AccordionTrigger className="text-left text-sm font-semibold">What if it stops working?</AccordionTrigger>
          <AccordionContent className="text-sm text-muted-foreground">
            We provide free replacement within the warranty period covered by our replacement policy.
            Just message us on WhatsApp with your order reference and we&apos;ll fix it — usually within minutes.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="faq-payment">
          <AccordionTrigger className="text-left text-sm font-semibold">Which payment methods do you accept?</AccordionTrigger>
          <AccordionContent className="text-sm text-muted-foreground">
            bKash, Nagad, Rocket, and bank transfer. Card payments are available on request. You
            only pay after confirming the order on WhatsApp or Telegram.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="faq-account">
          <AccordionTrigger className="text-left text-sm font-semibold">Do I need to create an account?</AccordionTrigger>
          <AccordionContent className="text-sm text-muted-foreground">
            No. Checkout is guest-friendly — just your name and WhatsApp number are enough to place an order.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
