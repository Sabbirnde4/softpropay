import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { fetchPublishedPosts } from "@/lib/posts";
import { canonicalUrl, getContentHubGraph, jsonLdScript } from "@/lib/schema";
import { CONTENT_TITLE, CONTENT_DESCRIPTION } from "@/lib/contentHub";
import { ContentHubView } from "@/components/content/ContentHubView";

const postsQuery = queryOptions({ queryKey: ["posts"], queryFn: fetchPublishedPosts, staleTime: 60_000 });

export const Route = createFileRoute("/guides/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(postsQuery),
  head: ({ loaderData }) => {
    const url = canonicalUrl("/guides");
    const title = CONTENT_TITLE;
    const description = CONTENT_DESCRIPTION;
    return {
      meta: [
        { title }, { name: "description", content: description },
        { property: "og:title", content: title }, { property: "og:description", content: description },
        { property: "og:url", content: url }, { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: title }, { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [jsonLdScript(getContentHubGraph(loaderData ?? []))],
    };
  },
  errorComponent: () => <div className="container-page py-16 text-center text-muted-foreground">Guides could not load. Please refresh.</div>,
  notFoundComponent: () => <div className="container-page py-16 text-center">Not found</div>,
  component: GuidesPage,
});

function GuidesPage() {
  const { data: posts } = useSuspenseQuery(postsQuery);
  return <ContentHubView posts={posts} />;
}
