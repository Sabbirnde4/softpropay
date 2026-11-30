import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listProductsTool from "./tools/list-products";
import searchProductsTool from "./tools/search-products";
import getProductTool from "./tools/get-product";
import listOrdersTool from "./tools/list-orders";
import getOrderTool from "./tools/get-order";
import updateOrderStatusTool from "./tools/update-order-status";

// The OAuth issuer must be the direct Supabase host. Only the project ref
// survives publish unchanged, and Vite inlines this literal at build time.
const projectRef = import.meta.env['VITE_SUPABASE_PROJECT_ID'] ?? "project-ref-unset";

export default defineMcp({
  name: "softpropay",
  title: "SoftProPay",
  version: "0.1.0",
  instructions:
    "Tools for the SoftProPay digital product store. Use `list_products`, `search_products` (name/category/keyword search with pagination) and `get_product` to browse the catalog and pricing packages. Use `list_orders`, `get_order` and `update_order_status` for order management — these act as the signed-in user and only store admins can see or change orders.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [
    listProductsTool,
    searchProductsTool,
    getProductTool,
    listOrdersTool,
    getOrderTool,
    updateOrderStatusTool,
  ],
});
