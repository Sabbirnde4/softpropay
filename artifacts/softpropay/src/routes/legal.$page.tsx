import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { canonicalUrl, getPageGraph, jsonLdScript } from "@/lib/schema";

const pages: Record<string, { title: string; body: { h?: string; p: string }[] }> = {
  terms: {
    title: "Terms & Conditions",
    body: [
      { p: "By using SoftProPay you agree to these terms. Please read them before placing an order." },
      { h: "Products and services", p: "We offer authorized licenses, official subscription assistance, and legitimate digital services. We do not offer cracked software, stolen accounts, or unauthorized keys." },
      { h: "Orders", p: "Orders are placed through WhatsApp or Telegram. Placing an order does not guarantee availability until confirmed by our team." },
      { h: "Payment", p: "Payments are made manually through Send Money. See our Payment Policy for details." },
      { h: "Delivery", p: "Digital delivery times are indicative and depend on the specific product. See our Delivery Policy." },
      { h: "Refunds and replacements", p: "Refunds and replacements are handled per the Refund and Replacement policies." },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    body: [
      { p: "We respect your privacy and only collect information required to process your order." },
      { h: "Information we collect", p: "Name, phone, email, order details, and payment references you provide voluntarily." },
      { h: "How we use it", p: "To process orders, deliver products, verify payments and provide support." },
      { h: "Sharing", p: "We do not sell your data. We only share information with the messaging platforms you contact us through." },
    ],
  },
  refund: {
    title: "Refund Policy",
    body: [
      { p: "Refunds may be available depending on the product and delivery status." },
      { h: "Before activation", p: "Most products are refundable before activation." },
      { h: "After activation", p: "Subscriptions and license keys generally cannot be refunded after activation, but replacement may be available." },
      { h: "How to request", p: "Contact us on WhatsApp or Telegram with your order reference." },
    ],
  },
  replacement: {
    title: "Replacement Policy",
    body: [
      { p: "We provide replacement support for products that fail due to a fault on our side." },
      { h: "Eligible cases", p: "Activation failures, keys not working, subscriptions ending earlier than promised." },
      { h: "How to request", p: "Message us with your order reference and a short description of the issue." },
    ],
  },
  delivery: {
    title: "Delivery Policy",
    body: [
      { p: "Products are delivered digitally via WhatsApp, Telegram or email based on your preference." },
      { h: "Delivery times", p: "Each product page shows expected delivery time. Delays may occur outside business hours." },
      { h: "Activation guidance", p: "Where relevant, we provide step-by-step activation guidance." },
    ],
  },
  payment: {
    title: "Payment Policy",
    body: [
      { p: "All payments are completed manually through Send Money. Please read carefully." },
      { h: "Use Send Money only", p: "Do not use Cash Out. Use the correct Send Money number provided on the payment page." },
      { h: "Correct amount", p: "Verify the exact amount and reference before sending. Wrong amounts may delay your order." },
      { h: "Transaction ID and screenshot", p: "You must provide the Transaction ID. Screenshots may be requested for verification." },
      { h: "Processing", p: "Orders are processed only after payment verification. Incorrect payment information may delay the order." },
      { h: "Refund eligibility", p: "Refunds depend on product delivery status and product type. See the Refund Policy." },
    ],
  },
  "acceptable-use": {
    title: "Acceptable Use Policy",
    body: [
      { p: "You agree not to use our services for unlawful, deceptive or abusive purposes." },
      { h: "Prohibited", p: "Reselling accounts or credentials, sharing licenses in violation of vendor terms, or attempting to defraud us or other customers." },
      { h: "Enforcement", p: "We may refuse or cancel orders that violate this policy." },
    ],
  },
};

export const Route = createFileRoute("/legal/$page")({
  loader: ({ params }) => {
    const page = pages[params.page];
    if (!page) throw notFound();
    return page;
  },
  head: ({ params, loaderData }) => {
    const path = `/legal/${encodeURIComponent(params.page)}`;
    const url = canonicalUrl(path);
    if (!loaderData) {
      return { meta: [{ title: "Not found" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.title} — SoftProPay`;
    const description = loaderData.body[0]?.p?.slice(0, 200) ?? `${loaderData.title} for SoftProPay.`;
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
      scripts: [jsonLdScript(getPageGraph(path, title, description))],
    };
  },
  component: LegalPage,
});

function LegalPage() {
  const page = Route.useLoaderData() as { title: string; body: { h?: string; p: string }[] };
  return (
    <div className="container-page py-8">
      <div className="mx-auto max-w-3xl">
        <nav className="text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Home</Link> / <span>Legal</span>
        </nav>
        <h1 className="mt-2 text-xl font-bold sm:text-2xl md:text-3xl">{page.title}</h1>
        <div className="mt-6 space-y-4 rounded-2xl border bg-card p-6">
          {page.body.map((b, i) => (
            <div key={i}>
              {b.h && <h2 className="mt-2 text-base font-semibold">{b.h}</h2>}
              <p className="mt-1 text-sm text-muted-foreground">{b.p}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
      </div>
    </div>
  );
}
