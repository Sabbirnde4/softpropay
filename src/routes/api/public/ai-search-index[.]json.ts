import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";

const BASE_URL = "https://www.softpropay.com";

export const Route = createFileRoute("/api/public/ai-search-index.json")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { data: products, error } = await supabase
            .from("products")
            .select("id, title, slug, short_description, description, starting_price, original_price, currency, brand, category_id, availability, delivery_time, is_featured, is_best_seller, active, updated_at")
            .eq("active", true)
            .order("title", { ascending: true });

          if (error) throw error;

          const { data: categories } = await supabase.from("categories").select("id, slug, name").eq("active", true);
          const { data: posts } = await supabase.from("posts").select("title, slug, question, direct_answer, topic, updated_at").eq("status", "published").order("published_at", { ascending: false });
          const categoryMap = Object.fromEntries((categories ?? []).map((c) => [c.id, c]));

          const index = (products ?? []).map((p) => {
            const category = p.category_id ? categoryMap[p.category_id] : undefined;
            const discount = p.original_price && p.original_price > p.starting_price
              ? Math.round(((Number(p.original_price) - Number(p.starting_price)) / Number(p.original_price)) * 100)
              : undefined;
            return {
              type: "Product",
              id: p.id,
              name: p.title,
              slug: p.slug,
              url: `${BASE_URL}/products/${p.slug}`,
              brand: p.brand || undefined,
              category: category?.name || undefined,
              categorySlug: category?.slug || undefined,
              description: p.short_description || p.description || undefined,
              price: {
                currency: p.currency || "BDT",
                current: Number(p.starting_price ?? 0),
                original: p.original_price != null ? Number(p.original_price) : undefined,
                discountPercentage: discount,
              },
              availability: p.availability || "in_stock",
              deliveryTime: p.delivery_time || undefined,
              isFeatured: !!p.is_featured,
              isBestSeller: !!p.is_best_seller,
              lastModified: p.updated_at,
            };
          });

          return Response.json({
            site: {
              name: "SoftProPay",
              url: BASE_URL,
              locale: "en_BD",
              region: "Bangladesh",
              paymentMethods: ["bKash", "Nagad", "Rocket"],
              supportChannels: ["WhatsApp +8801734222467", "Telegram @Sabbirnde"],
            },
            products: index,
            guides: (posts ?? []).map((g) => ({
              type: "Article", name: g.title, url: `${BASE_URL}/guides/${g.slug}`,
              question: g.question || undefined, answer: g.direct_answer || undefined,
              topic: g.topic || undefined, lastModified: g.updated_at,
            })),
            generatedAt: new Date().toISOString(),
          }, {
            headers: {
              "Cache-Control": "public, max-age=3600",
            },
          });
        } catch (err) {
          console.error("[ai-search-index] failed", err);
          return Response.json({ error: "Unable to build search index" }, { status: 500 });
        }
      },
    },
  },
});
