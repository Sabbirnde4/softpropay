import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { notAuthenticated, supabaseForUser } from "../supabase";

export default defineTool({
  name: "get_product",
  title: "Get product",
  description:
    "Get one SoftProPay product by slug, including its description, features, delivery details and pricing packages.",
  inputSchema: { slug: z.string().trim().min(1).describe("The product slug, e.g. 'windows-11-pro'.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ slug }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);

    const { data: product, error } = await supabase
      .from("products")
      .select(
        "id, slug, title, brand, short_description, description, starting_price, original_price, currency, availability, region, license_type, delivery_time, features, requirements, activation_steps, refund_policy, replacement_policy, rating, review_count, active",
      )
      .eq("slug", slug)
      .eq("active", true)
      .maybeSingle();

    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!product) {
      return { content: [{ type: "text", text: `No active product found for slug "${slug}".` }], isError: true };
    }

    const { data: packages, error: packagesError } = await supabase
      .from("product_packages")
      .select("name, duration, price, original_price, description")
      .eq("product_id", product.id)
      .order("sort_order", { ascending: true });

    if (packagesError) {
      return { content: [{ type: "text", text: packagesError.message }], isError: true };
    }

    const result = { ...product, packages: packages ?? [] };
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      structuredContent: { product: result },
    };
  },
});
