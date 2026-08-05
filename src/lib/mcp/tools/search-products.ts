import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { notAuthenticated, supabaseForUser } from "../supabase";

export default defineTool({
  name: "search_products",
  title: "Search products",
  description:
    "Search the SoftProPay catalog by name, brand, keyword or category slug, with pagination. Returns matching products plus the total match count.",
  inputSchema: {
    query: z
      .string()
      .trim()
      .optional()
      .describe("Free-text keyword matched against product title, brand, and descriptions."),
    category: z
      .string()
      .trim()
      .optional()
      .describe("Category slug to filter by, e.g. 'ai-subscriptions'."),
    limit: z.number().int().optional().describe("Results per page (default 20, max 50)."),
    offset: z.number().int().optional().describe("Number of results to skip (default 0)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query, category, limit, offset }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);

    const take = Math.min(Math.max(limit ?? 20, 1), 50);
    const skip = Math.max(offset ?? 0, 0);

    let categoryId: string | null = null;
    if (category) {
      const { data: cat, error: catError } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", category)
        .maybeSingle();
      if (catError) return { content: [{ type: "text", text: catError.message }], isError: true };
      if (!cat) {
        return {
          content: [{ type: "text", text: `No category found for slug "${category}".` }],
          isError: true,
        };
      }
      categoryId = cat.id;
    }

    let request = supabase
      .from("products")
      .select(
        "slug, title, brand, short_description, starting_price, original_price, currency, availability, delivery_time, is_featured, is_best_seller, rating, review_count, category_id",
        { count: "exact" },
      )
      .eq("active", true);

    if (categoryId) request = request.eq("category_id", categoryId);
    if (query) {
      const term = query.replace(/[%,]/g, " ").trim();
      if (term) {
        request = request.or(
          `title.ilike.%${term}%,brand.ilike.%${term}%,short_description.ilike.%${term}%,description.ilike.%${term}%`,
        );
      }
    }

    const { data, error, count } = await request
      .order("is_best_seller", { ascending: false })
      .order("title", { ascending: true })
      .range(skip, skip + take - 1);

    if (error) return { content: [{ type: "text", text: error.message }], isError: true };

    const products = data ?? [];
    const total = count ?? products.length;
    const result = {
      products,
      pagination: {
        limit: take,
        offset: skip,
        total,
        returned: products.length,
        has_more: skip + products.length < total,
        next_offset: skip + products.length < total ? skip + products.length : null,
      },
    };

    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      structuredContent: result,
    };
  },
});
