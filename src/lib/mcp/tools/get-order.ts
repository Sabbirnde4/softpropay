import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { notAuthenticated, supabaseForUser } from "../supabase";

export default defineTool({
  name: "get_order",
  title: "Get order",
  description:
    "Get one SoftProPay order by its reference (e.g. DS-260804-A1B2C3), including the purchased items. Admins only.",
  inputSchema: { order_reference: z.string().trim().min(3).describe("The order reference shown to the customer.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ order_reference }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);

    const { data: order, error } = await supabase
      .from("orders")
      .select(
        "id, order_reference, customer_name, phone, email, preferred_contact, delivery_method, note, admin_note, total_amount, status, payment_method, txn_id, created_at, updated_at",
      )
      .eq("order_reference", order_reference)
      .maybeSingle();

    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!order) {
      return {
        content: [
          {
            type: "text",
            text: `No order "${order_reference}" is visible. Orders are readable only by SoftProPay admins.`,
          },
        ],
        isError: true,
      };
    }

    const { data: items, error: itemsError } = await supabase
      .from("order_items")
      .select("title, package_name, duration, quantity, unit_price")
      .eq("order_id", order.id);

    if (itemsError) return { content: [{ type: "text", text: itemsError.message }], isError: true };

    const { id: _id, ...rest } = order;
    const result = { ...rest, items: items ?? [] };
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      structuredContent: { order: result },
    };
  },
});
