import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { notAuthenticated, supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_products",
  title: "List products",
  description:
    "List the SoftProPay digital product catalog (title, slug, brand, price, availability). Optionally filter by a search term.",
  inputSchema: {
    search: z.string().trim().optional().describe("Optional text to match against product title or brand."),
    limit: z.number().int().optional().describe("Maximum number of products to return (default 25)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ search, limit }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);
    const take = Math.min(Math.max(limit ?? 25, 1), 100);

    let query = supabase
      .from("products")
      .select(
        "slug, title, brand, starting_price, original_price, currency, availability, delivery_time, is_featured, is_best_seller, active",
      )
      .eq("active", true)
      .order("is_best_seller", { ascending: false })
      .limit(take);

    if (search) query = query.or(`title.ilike.%${search}%,brand.ilike.%${search}%`);

    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };

    return {
      content: [{ type: "text", text: JSON.stringify(data ?? [], null, 2) }],
      structuredContent: { products: data ?? [] },
    };
  },
});
