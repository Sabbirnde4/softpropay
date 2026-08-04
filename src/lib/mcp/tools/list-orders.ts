import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { notAuthenticated, supabaseForUser } from "../supabase";

const STATUSES = ["pending", "paid", "delivered", "cancelled"] as const;

export default defineTool({
  name: "list_orders",
  title: "List orders",
  description:
    "List SoftProPay orders with customer, amount and status. Only store admins can read orders; other users get an empty list.",
  inputSchema: {
    status: z.enum(STATUSES).optional().describe("Only return orders with this status."),
    limit: z.number().int().optional().describe("Maximum number of orders to return (default 20)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ status, limit }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);
    const take = Math.min(Math.max(limit ?? 20, 1), 100);

    let query = supabase
      .from("orders")
      .select(
        "order_reference, customer_name, phone, total_amount, status, payment_method, txn_id, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(take);

    if (status) query = query.eq("status", status);

    const { data, error } = await query;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };

    const orders = data ?? [];
    if (orders.length === 0) {
      return {
        content: [
          {
            type: "text",
            text: "No orders visible. Orders are readable only by SoftProPay admins.",
          },
        ],
        structuredContent: { orders: [] },
      };
    }

    return {
      content: [{ type: "text", text: JSON.stringify(orders, null, 2) }],
      structuredContent: { orders },
    };
  },
});
