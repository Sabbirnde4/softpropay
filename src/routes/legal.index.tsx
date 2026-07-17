import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

const policies = [
  { slug: "terms", title: "Terms & Conditions" },
  { slug: "privacy", title: "Privacy Policy" },
  { slug: "refund", title: "Refund Policy" },
  { slug: "replacement", title: "Replacement Policy" },
  { slug: "delivery", title: "Delivery Policy" },
  { slug: "payment", title: "Payment Policy" },
  { slug: "acceptable-use", title: "Acceptable Use" },
];

export const Route = createFileRoute("/legal/")({
  head: () => ({
    meta: [
      { title: "Legal & Policies — DigitalStore BD" },
      { name: "description", content: "All store policies including terms, privacy, refund, delivery and payment." },
    ],
  }),
  component: LegalIndex,
});

function LegalIndex() {
  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-semibold sm:text-3xl">Legal & Policies</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Read the policies that govern purchases and use of our services.
        </p>
        <ul className="mt-8 divide-y rounded-xl border bg-card">
          {policies.map((p) => (
            <li key={p.slug}>
              <Link
                to="/legal/$page"
                params={{ page: p.slug }}
                className="flex items-center justify-between px-5 py-4 text-sm font-medium hover:bg-accent"
              >
                <span>{p.title}</span>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
