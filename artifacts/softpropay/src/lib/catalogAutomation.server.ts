import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { mapProduct } from "@/data/productsApi";
import { buildCatalogDraft, canDraftProduct, catalogDraftSnapshot } from "@/lib/catalogDraft";

export type AutomationResult = {
  ok: boolean; message: string; slug?: string; created?: boolean;
};
const INTERVAL = 12 * 60 * 60_000;

/** Shared by the admin, product-save hook and background worker. Never publishes. */
export async function runCatalogAutomation(
  sb: SupabaseClient<Database>,
  { force = false, productId }: { force?: boolean; productId?: string } = {},
): Promise<AutomationResult> {
  const { data: state, error: stateError } = await sb.from("ai_post_autopilot").select("*").eq("id", 1).maybeSingle();
  if (stateError || !state) return { ok: false, message: "Automation settings could not be read. Check the server database connection and automation table." };
  if (!state.enabled) return { ok: true, message: "Automation is off." };
  if (!force && state.last_run_at && Date.now() - Date.parse(state.last_run_at) < INTERVAL) {
    return { ok: true, message: "Next background check is not due yet." };
  }
  const now = new Date().toISOString();
  const lease = new Date(Date.now() + 10 * 60_000).toISOString();
  const { data: claimed, error: claimError } = await sb.from("ai_post_autopilot")
    .update({ locked_until: lease }).eq("id", 1).eq("enabled", true)
    .or(`locked_until.is.null,locked_until.lt.${now}`).select("id");
  if (claimError) return { ok: false, message: "Could not reserve an automation run." };
  if (!claimed?.length) return { ok: true, message: "Another automation run is already processing." };
  let result: AutomationResult = { ok: false, message: "The automation run did not finish." };
  try {
    let query = sb.from("products").select("*, product_packages(*)").eq("active", true).order("updated_at", { ascending: false });
    if (productId) query = query.eq("id", productId);
    const [products, categories, posts] = await Promise.all([
      query, sb.from("categories").select("id,name,slug"), sb.from("posts").select("slug,body"),
    ]);
    if (products.error || categories.error || posts.error) throw new Error("catalog_read");
    const categoryMap = Object.fromEntries((categories.data ?? []).map((c) => [c.id, c]));
    const existing = new Set((posts.data ?? []).map((p) => p.slug));
    for (const post of posts.data ?? []) {
      const marker = /<!-- catalog-version:(catalog-[a-f0-9-]+) -->/.exec(post.body);
      if (marker) existing.add(marker[1]);
    }
    result = { ok: true, message: "All eligible product versions already have guides. No duplicate draft created." };
    for (const row of products.data ?? []) {
      const product = mapProduct(row, categoryMap);
      if (!canDraftProduct(product)) continue;
      const version = createHash("sha256").update(JSON.stringify(catalogDraftSnapshot(product))).digest("hex").slice(0, 20);
      const slug = `catalog-${product.id}-${version}`;
      if (existing.has(slug)) continue;
      const { error } = await sb.from("posts").insert(buildCatalogDraft(product, slug));
      if (error?.code === "23505") {
        result = { ok: true, message: "A draft for this product version already exists." };
        break;
      }
      if (error) throw new Error("draft_save");
      result = { ok: true, created: true, slug, message: `Draft ready for review: ${product.title}` };
      break; // One draft per run; no unbounded content or AI spending.
    }
  } catch {
    result = { ok: false, message: "Could not read the catalog or save a draft. No existing post was changed. Check database access and try again." };
  } finally {
    const { error } = await sb.from("ai_post_autopilot").update({
      locked_until: null, last_run_at: now, updated_at: now,
      last_result: result.message, paused_reason: result.ok ? null : result.message,
    }).eq("id", 1).eq("locked_until", lease);
    if (error) result = { ...result, ok: false, message: `${result.message} Run status could not be saved; the lock will expire automatically.` };
  }
  return result;
}

let started = false;
let checking = false;
let nextCheck = 0;

/** Opportunistic: resumes after process restarts; no promise of waking a sleeping host. */
export function startCatalogAutomation() {
  if (started) return;
  started = true;
  const check = async () => {
    if (checking || Date.now() < nextCheck) return;
    checking = true;
    nextCheck = Date.now() + 60_000;
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await runCatalogAutomation(supabaseAdmin);
    } catch {
      // Admin status endpoint reports database connectivity; avoid logging credentials.
    } finally { checking = false; }
  };
  void check();
  setInterval(() => void check(), 60_000).unref();
}
