import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { notAuthenticated, supabaseForUser } from "../supabase";

const STATUSES = ["pending", "paid", "delivered", "cancelled"] as const;

export default defineTool({
  name: "update_order_status",
  title: "Update order status",
  description:
    "Change the status of a SoftProPay order (pending, paid, delivered, cancelled) and optionally set an internal admin note. Admins only.",
  inputSchema: {
    order_reference: z.string().trim().min(3).describe("The order reference to update."),
    status: z.enum(STATUSES).describe("The new order status."),
    admin_note: z.string().trim().optional().describe("Optional internal note stored with the order."),
  },
  annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ order_reference, status, admin_note }, ctx) => {
    if (!ctx.isAuthenticated()) return notAuthenticated();
    const supabase = supabaseForUser(ctx);

    const patch: Record<string, string> = { status };
    if (admin_note) patch['admin_note'] = admin_note;

    const { data, error } = await supabase
      .from("orders")
      .update(patch)
      .eq("order_reference", order_reference)
      .select("order_reference, status, admin_note, updated_at");

    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: "text",
            text: `Could not update "${order_reference}". It may not exist, or you are not a SoftProPay admin.`,
          },
        ],
        isError: true,
      };
    }

    return {
      content: [{ type: "text", text: JSON.stringify(data[0], null, 2) }],
      structuredContent: { order: data[0] },
    };
  },
});
