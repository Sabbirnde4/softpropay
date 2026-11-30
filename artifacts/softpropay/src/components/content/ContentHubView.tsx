import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, BookOpen, Search, X, FileText, RotateCcw } from "lucide-react";
import type { Post } from "@/lib/posts";
import { CONTENT_RESOURCES, filterContentPosts } from "@/lib/contentHub";

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function summary(p: Post) {
  return p.direct_answer || p.meta_description;
}

function Meta({ post }: { post: Post }) {
  const date = formatDate(post.updated_at);
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
      {post.author && <span>By {post.author}</span>}
      {post.author && date && <span aria-hidden className="h-1 w-1 rounded-full bg-border" />}
      {date && (
        <span>
          Updated <time dateTime={post.updated_at}>{date}</time>
        </span>
      )}
    </div>
  );
}

function Cover({ post, className }: { post: Post; className: string }) {
  if (post.cover_url) {
    return (
      <div className={`overflow-hidden bg-muted ${className}`}>
        <img
          src={post.cover_url}
          alt=""
          width={1200}
          height={630}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }
  return (
    <div aria-hidden className={`relative flex items-end overflow-hidden bg-gradient-hero p-4 ${className}`}>
      <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-primary-glow/30 blur-2xl" />
      <span className="relative font-[family-name:var(--font-heading)] text-xs font-semibold uppercase tracking-[0.18em] text-hero-muted">
        {post.topic || "Guide"}
      </span>
    </div>
  );
}

function FeaturedCard({ post }: { post: Post }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-shadow duration-300 hover:shadow-elegant md:grid md:grid-cols-5">
      <Cover post={post} className="aspect-[16/9] md:col-span-2 md:aspect-auto md:h-full" />
      <div className="flex flex-col gap-3 p-5 sm:p-7 md:col-span-3">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-gold-foreground dark:text-gold">
            Latest
          </span>
          {post.topic && <span className="text-xs font-semibold uppercase tracking-wider text-primary">{post.topic}</span>}
        </div>
        <h3 className="text-xl font-bold leading-snug sm:text-2xl">
          <Link
            to="/guides/$slug"
            params={{ slug: post.slug }}
            className={`rounded-sm after:absolute after:inset-0 after:content-[''] group-hover:text-primary ${focusRing}`}
          >
            {post.title}
          </Link>
        </h3>
        {summary(post) && <p className="line-clamp-3 text-muted-foreground">{summary(post)}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <Meta post={post} />
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            Read
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </span>
        </div>
      </div>
    </article>
  );
}

function PostCard({ post }: { post: Post }) {
  return (
    <li>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card focus-within:border-primary/40">
        <Cover post={post} className="aspect-[16/8]" />
        <div className="flex flex-1 flex-col gap-2 p-5">
          {post.topic && <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">{post.topic}</span>}
          <h3 className="text-base font-semibold leading-snug sm:text-lg">
            <Link
              to="/guides/$slug"
              params={{ slug: post.slug }}
              className={`rounded-sm after:absolute after:inset-0 after:content-[''] group-hover:text-primary ${focusRing}`}
            >
              {post.title}
            </Link>
          </h3>
          {summary(post) && <p className="line-clamp-3 text-sm text-muted-foreground">{summary(post)}</p>}
          <div className="mt-auto pt-3">
            <Meta post={post} />
          </div>
        </div>
      </article>
    </li>
  );
}

export function ContentHubView({ posts: suppliedPosts }: { posts: Post[] }) {
  const posts = useMemo(() => filterContentPosts(suppliedPosts), [suppliedPosts]);
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");

  const topics = useMemo(
    () => Array.from(new Set(posts.map((p) => p.topic?.trim()).filter((t): t is string => !!t))).sort(),
    [posts],
  );

  const filtered = useMemo(() => filterContentPosts(posts, topic, query), [posts, query, topic]);

  const isFiltering = query.trim() !== "" || topic !== "";
  const [featured, ...rest] = filtered;
  const reset = () => {
    setQuery("");
    setTopic("");
  };

  return (
    <div className="container-page py-8 sm:py-12">
      {/* Header */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-hero px-5 py-10 text-hero-fg sm:px-10 sm:py-14">
        <div aria-hidden className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-primary-glow/25 blur-3xl" />
        <div className="relative max-w-3xl">
          <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-hero-muted">
            <span aria-hidden className="h-px w-6 bg-gold" />
            Content hub
          </p>
          <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">
            Content &amp; buying guides
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-hero-muted sm:text-lg">
            Plain-language answers about digital services, AI subscriptions and software licenses: what each plan
            includes, what to check before buying, and how to arrange an order through WhatsApp or Telegram.
            Learn about local payments with bKash, Nagad or Rocket.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/products"
              className={`inline-flex h-11 items-center gap-2 rounded-xl bg-hero-primary px-5 text-sm font-semibold text-hero-primary-foreground transition-transform hover:-translate-y-0.5 ${focusRing} focus-visible:ring-offset-hero-bg`}
            >
              Browse products
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              to="/how-to-order"
              className={`inline-flex h-11 items-center gap-2 rounded-xl border border-hero-border px-5 text-sm font-semibold text-hero-fg transition-colors hover:border-hero-border-hover hover:bg-hero-card-hover ${focusRing}`}
            >
              How ordering works
            </Link>
          </div>
        </div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
        {/* Articles */}
        <section aria-labelledby="articles-heading">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="articles-heading" className="text-xl font-bold sm:text-2xl">
                Articles &amp; answers
              </h2>
              <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
                {posts.length === 0
                  ? "Nothing published yet."
                  : isFiltering
                    ? `${filtered.length} of ${posts.length} articles`
                    : `${posts.length} published ${posts.length === 1 ? "article" : "articles"}`}
              </p>
            </div>
            {posts.length > 0 && (
              <div className="relative w-full sm:w-72">
                <label htmlFor="content-search" className="sr-only">
                  Search articles by title, topic or answer
                </label>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <input
                  id="content-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search guides"
                  className="h-11 w-full rounded-xl border border-input bg-card pl-9 pr-9 text-sm shadow-soft transition-colors placeholder:text-muted-foreground focus-visible:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className={`absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground ${focusRing}`}
                  >
                    <X className="h-4 w-4" aria-hidden />
                  </button>
                )}
              </div>
            )}
          </div>

          {topics.length > 0 && (
            <div role="group" aria-label="Filter by topic" className="mt-5 flex flex-wrap gap-2">
              {["", ...topics].map((t) => {
                const active = topic === t;
                return (
                  <button
                    key={t || "all"}
                    type="button"
                    onClick={() => setTopic(t)}
                    aria-pressed={active}
                    className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${focusRing} ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground/80 hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
                    }`}
                  >
                    {t || "All topics"}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-6">
            {posts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-12 text-center">
                <BookOpen className="mx-auto h-8 w-8 text-primary" aria-hidden />
                <p className="mt-3 font-[family-name:var(--font-heading)] text-lg font-semibold">Guides are on the way</p>
                <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                  No articles are published yet. The resources on this page already cover pricing, ordering, payment and common questions.
                </p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-12 text-center">
                <FileText className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden />
                <p className="mt-3 font-[family-name:var(--font-heading)] text-lg font-semibold">No matching articles</p>
                <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                  {query.trim() ? <>Nothing matches “{query.trim()}”{topic ? ` in ${topic}` : ""}.</> : <>No articles in {topic}.</>}{" "}
                  Try a broader word or another topic.
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className={`mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold shadow-soft transition-colors hover:border-primary/40 hover:text-primary ${focusRing}`}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden />
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <FeaturedCard post={featured} />
                {rest.length > 0 && (
                  <ul className="grid gap-5 sm:grid-cols-2">
                    {rest.map((p) => (
                      <PostCard key={p.id} post={p} />
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Resources */}
        <aside aria-labelledby="resources-heading" className="lg:sticky lg:top-24 lg:self-start">
          <h2 id="resources-heading" className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/70">
            <span aria-hidden className="h-px w-4 bg-primary" />
            Before you order
          </h2>
          <ul className="mt-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-card">
            {CONTENT_RESOURCES.map((r) => (
              <li key={r.to}>
                <Link
                  to={r.to}
                  className={`group flex items-start gap-3 p-4 transition-colors hover:bg-accent/60 focus-visible:bg-accent/60 ${focusRing} focus-visible:ring-inset focus-visible:ring-offset-0`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold group-hover:text-primary">{r.title}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{r.description}</span>
                  </span>
                  <ArrowUpRight
                    className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
