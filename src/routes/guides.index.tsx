import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { fetchPublishedPosts } from "@/lib/posts";
import { canonicalUrl, getPageGraph, jsonLdScript } from "@/lib/schema";

const postsQuery = queryOptions({ queryKey: ["posts"], queryFn: fetchPublishedPosts, staleTime: 60_000 });

export const Route = createFileRoute("/guides/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(postsQuery),
  head: () => {
    const url = canonicalUrl("/guides");
    const title = "Guides & Answers — SoftProPay Bangladesh";
    const description = "Clear answers and step-by-step guides on buying subscriptions, software licenses and digital products in Bangladesh with bKash, Nagad or Rocket.";
    return {
      meta: [
        { title }, { name: "description", content: description },
        { property: "og:title", content: title }, { property: "og:description", content: description },
        { property: "og:url", content: url }, { property: "og:type", content: "website" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [jsonLdScript(getPageGraph("/guides", title, description, "CollectionPage"))],
    };
  },
  errorComponent: () => <div className="container-page py-16 text-center text-muted-foreground">Guides could not load. Please refresh.</div>,
  notFoundComponent: () => <div className="container-page py-16 text-center">Not found</div>,
  component: GuidesPage,
});

function GuidesPage() {
  const { data: posts } = useSuspenseQuery(postsQuery);
  const topics = Array.from(new Set(posts.map((p) => p.topic).filter(Boolean)));
  const [topic, setTopic] = useState("");
  const shown = topic ? posts.filter((p) => p.topic === topic) : posts;

  return (
    <div className="container-page py-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-2xl font-bold sm:text-3xl">Guides & Answers</h1>
        <p className="mt-2 text-muted-foreground">Straight answers about buying digital products in Bangladesh.</p>
        {topics.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {["", ...topics].map((t) => (
              <button key={t || "all"} type="button" onClick={() => setTopic(t)} aria-pressed={topic === t}
                className={`rounded-full border px-3 py-1.5 text-sm ${topic === t ? "bg-primary text-primary-foreground border-primary" : "hover:bg-muted"}`}>
                {t || "All"}
              </button>
            ))}
          </div>
        )}
        {shown.length === 0 ? (
          <p className="mt-10 text-center text-muted-foreground">No guides published yet.</p>
        ) : (
          <ul className="mt-6 divide-y border-y">
            {shown.map((p) => (
              <li key={p.id} className="py-5">
                <Link to="/guides/$slug" params={{ slug: p.slug }} className="group block">
                  {p.topic && <div className="text-xs font-medium uppercase tracking-wide text-primary">{p.topic}</div>}
                  <h2 className="mt-1 text-lg font-semibold group-hover:underline">{p.title}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{p.direct_answer || p.meta_description}</p>
                  <div className="mt-2 text-xs text-muted-foreground">Updated {new Date(p.updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
