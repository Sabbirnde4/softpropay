import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { fetchPublishedPost } from "@/lib/posts";
import { fetchProducts } from "@/data/productsApi";
import { getArticleGraph, guideUrl, jsonLdScript } from "@/lib/schema";
import { RichDescription } from "@/components/shared/RichDescription";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon, TelegramIcon } from "@/components/shared/BrandIcons";
import { siteConfig } from "@/config/siteConfig";

const postQuery = (slug: string) => queryOptions({
  queryKey: ["post", slug],
  queryFn: async () => {
    const post = await fetchPublishedPost(slug);
    if (!post) throw notFound();
    return post;
  },
  staleTime: 60_000,
});

export const Route = createFileRoute("/guides/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(postQuery(params.slug)),
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Guide — SoftProPay" }, { name: "robots", content: "noindex" }] };
    const url = guideUrl(params.slug);
    const description = loaderData.meta_description || loaderData.direct_answer.slice(0, 160);
    const title = `${loaderData.title} — SoftProPay`;
    const image = loaderData.cover_url?.startsWith("https://") ? loaderData.cover_url : null;
    return {
      meta: [
        { title }, { name: "description", content: description },
        { property: "og:title", content: title }, { property: "og:description", content: description },
        { property: "og:url", content: url }, { property: "og:type", content: "article" },
        ...(image ? [{ property: "og:image", content: image }, { name: "twitter:image", content: image }] : []),
        { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [jsonLdScript(getArticleGraph({ ...loaderData, description }))],
    };
  },
  errorComponent: () => <div className="container-page py-16 text-center text-muted-foreground">This guide could not load. Please refresh.</div>,
  notFoundComponent: () => (
    <div className="container-page py-16 text-center">
      <h1 className="text-xl font-semibold">Guide not found</h1>
      <Link to="/guides" className="mt-3 inline-block text-primary hover:underline">See all guides</Link>
    </div>
  ),
  component: GuidePage,
});

function GuidePage() {
  const { slug } = Route.useParams();
  const { data: post } = useSuspenseQuery(postQuery(slug));
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: fetchProducts, enabled: post.related_product_ids.length > 0 });
  const related = products.filter((p) => post.related_product_ids.includes(p.id));
  const msg = encodeURIComponent(`Hi, I read "${post.title}" (${guideUrl(post.slug)}) and want to order.`);
  const updated = new Date(post.updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="container-page py-8">
      <article className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground"><Link to="/guides" className="hover:underline">Content</Link>{post.topic && <> · {post.topic}</>}</nav>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl md:text-4xl">{post.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">By {post.author} · Updated <time dateTime={post.updated_at}>{updated}</time></p>

        {post.direct_answer && (
          <section aria-labelledby="quick-answer" className="mt-6 rounded-xl border-l-4 border-primary bg-primary/5 p-5">
            <h2 id="quick-answer" className="text-base font-semibold">{post.question || "Quick answer"}</h2>
            <p className="mt-2 leading-relaxed">{post.direct_answer}</p>
          </section>
        )}

        {post.cover_url && (
          <img src={post.cover_url} alt="" width={1200} height={630} loading="lazy" decoding="async" className="mt-6 aspect-[1200/630] w-full rounded-xl object-cover bg-muted" />
        )}

        {post.body && <RichDescription text={post.body} className="mt-8" topLevelHeadings />}

        {post.faqs.length > 0 && (
          <section aria-labelledby="faq" className="mt-10 border-t pt-8">
            <h2 id="faq" className="text-xl font-bold">Questions & answers</h2>
            <dl className="mt-4 space-y-5">
              {post.faqs.map((f, i) => (
                <div key={i}><dt className="font-semibold">{f.question}</dt><dd className="mt-1 text-muted-foreground">{f.answer}</dd></div>
              ))}
            </dl>
          </section>
        )}

        <section className="mt-10 rounded-xl border p-5">
          <h2 className="font-semibold">Ready to order?</h2>
          <p className="mt-1 text-sm text-muted-foreground">Message us and we'll help you choose the right package.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Button asChild variant="whatsappOutline"><a href={`https://wa.me/${siteConfig.whatsappNumber}?text=${msg}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="w-4 h-4" /> Order via WhatsApp</a></Button>
            <Button asChild variant="telegramOutline"><a href={`https://t.me/${siteConfig.telegramUsername}?text=${msg}`} target="_blank" rel="noopener noreferrer"><TelegramIcon className="w-4 h-4" /> Order via Telegram</a></Button>
          </div>
        </section>
      </article>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold">Related products</h2>
          <div className="product-grid">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}
    </div>
  );
}
