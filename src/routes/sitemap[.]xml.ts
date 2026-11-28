import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";

const BASE_URL = "https://www.softpropay.com";

type Entry = {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
};

const STATIC_ENTRIES: Entry[] = [
  { path: "/", changefreq: "daily", priority: "1.0" },
  { path: "/products", changefreq: "daily", priority: "0.9" },
  { path: "/guides", changefreq: "weekly", priority: "0.7" },
  { path: "/subscription-pricing-bd", changefreq: "daily", priority: "0.7" },
  { path: "/about", changefreq: "monthly", priority: "0.5" },
  { path: "/contact", changefreq: "monthly", priority: "0.5" },
  { path: "/faq", changefreq: "monthly", priority: "0.6" },
  { path: "/how-to-order", changefreq: "monthly", priority: "0.6" },
  { path: "/payment-guide", changefreq: "monthly", priority: "0.6" },
  { path: "/track-order", changefreq: "monthly", priority: "0.4" },
  { path: "/support", changefreq: "monthly", priority: "0.5" },
  { path: "/llms.txt", changefreq: "weekly", priority: "0.4" },
  { path: "/legal/terms", changefreq: "yearly", priority: "0.3" },
  { path: "/legal/privacy", changefreq: "yearly", priority: "0.3" },
  { path: "/legal/refund", changefreq: "yearly", priority: "0.3" },
  { path: "/legal/replacement", changefreq: "yearly", priority: "0.3" },
  { path: "/legal/delivery", changefreq: "yearly", priority: "0.3" },
  { path: "/legal/payment", changefreq: "yearly", priority: "0.3" },
  { path: "/legal/acceptable-use", changefreq: "yearly", priority: "0.3" },
];

async function loadDynamicEntries(): Promise<Entry[]> {
  const out: Entry[] = [];
  try {
    const [{ data: products }, { data: categories }] = await Promise.all([
      supabase
        .from("products")
        .select("slug, updated_at")
        .eq("active", true),
      supabase.from("categories").select("slug").eq("active", true),
    ]);
    const { data: posts, error: postsErr } = await supabase.from("posts").select("slug, updated_at").eq("status", "published");
    if (postsErr) console.error("[sitemap] failed to load posts", postsErr);
    for (const p of posts ?? []) {
      out.push({ path: `/guides/${p.slug}`, lastmod: new Date(p.updated_at).toISOString().slice(0, 10), changefreq: "weekly", priority: "0.7" });
    }
    for (const p of products ?? []) {
      if (!p.slug) continue;
      out.push({
        path: `/products/${p.slug}`,
        lastmod: p.updated_at ? new Date(p.updated_at).toISOString().slice(0, 10) : undefined,
        changefreq: "weekly",
        priority: "0.8",
      });
    }
    for (const c of categories ?? []) {
      if (!c.slug) continue;
      out.push({
        path: `/products?category=${encodeURIComponent(c.slug)}`,
        changefreq: "weekly",
        priority: "0.7",
      });
    }
  } catch (err) {
    // If Supabase is unreachable at build/serve time, still return a valid
    // sitemap with the static entries — better than a 500.
    console.error("[sitemap] failed to load dynamic entries", err);
  }
  return out;
}

function xmlEscape(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries = [...STATIC_ENTRIES, ...(await loadDynamicEntries())];
        const urls = entries.map((e) =>
          [
            "  <url>",
            `    <loc>${xmlEscape(BASE_URL + encodeURI(e.path))}</loc>`,
            e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            "  </url>",
          ]
            .filter(Boolean)
            .join("\n"),
        );
        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...urls,
          "</urlset>",
        ].join("\n");
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
