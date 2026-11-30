import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { REQUESTED_AI_COMBOS, REQUESTED_STEALTHWRITER, comboDescription } from "@/data/requestedAiCombos";

export type ComboImportResult = { ok: boolean; completed: string[]; message: string };

// Fixed IDs prevent duplicates. Partial inactive listings require admin review.
// New products remain inactive until their monthly package has been saved.
export async function importRequestedAiCombos(db: SupabaseClient<Database>): Promise<ComboImportResult> {
  const completed: string[] = [];
  const fail = (message: string): ComboImportResult => ({ ok: false, completed, message });
  const { data: admin, error: roleError } = await db.rpc("has_role", { _user_id: (await db.auth.getUser()).data.user?.id ?? "", _role: "admin" });
  if (roleError || !admin) return fail("Only a signed-in admin can import these products.");
  try {
    const { data: category, error: categoryError } = await db.from("categories").select("id").eq("slug", "ai-subscriptions").eq("active", true).single();
    if (categoryError || !category) return fail("The active AI Subscriptions category could not be found. No products were changed.");
    const { data: existing, error: readError } = await db.from("products").select("id,slug,active").in("slug", REQUESTED_AI_COMBOS.map((c) => c.slug));
    if (readError) return fail("Could not check existing products. No products were changed.");
    if (existing?.some((row) => !REQUESTED_AI_COMBOS.some((c) => c.slug === row.slug && c.id === row.id))) {
      return fail("A combo web address is already used by another product. Resolve that conflict before importing.");
    }
    const { data: stealth, error: stealthError } = await db.from("products").select("id,slug,starting_price,updated_at")
      .eq("id", REQUESTED_STEALTHWRITER.id).eq("slug", REQUESTED_STEALTHWRITER.slug).single();
    const { data: stealthPackages, error: packageReadError } = await db.from("product_packages").select("id,price,name,duration")
      .eq("product_id", REQUESTED_STEALTHWRITER.id);
    if (stealthError || !stealth || packageReadError) return fail("The existing StealthWriter listing could not be checked. No products were changed.");
    if (stealthPackages?.some((pkg) => pkg.id !== REQUESTED_STEALTHWRITER.packageId)) {
      return fail("StealthWriter now has other packages. Review it manually so newer pricing is not overwritten.");
    }
    if (!stealthPackages?.length && ![399, 400].includes(Number(stealth.starting_price))) {
      return fail("StealthWriter's price changed since this import was prepared. Review it manually before importing.");
    }
    for (const combo of REQUESTED_AI_COMBOS) {
      const current = existing?.find((row) => row.id === combo.id);
      if (current?.active) { completed.push(`${combo.title} (already imported; kept unchanged)`); continue; }
      if (current) return fail(`${combo.title} has an inactive listing from an earlier attempt. Review or remove that inactive listing before retrying; it has not been overwritten.`);
      const { error: productError } = await db.from("products").insert({
        id: combo.id, slug: combo.slug, title: combo.title, brand: "SoftProPay", category_id: category.id,
        short_description: combo.summary, description: comboDescription(combo), logo_url: "/images/softpropay-ai-combo.svg",
        starting_price: combo.price, currency: "BDT", availability: "in_stock", active: false,
        region: "Confirm before ordering", license_type: "Monthly subscription bundle",
        delivery_time: "Confirm before ordering", delivery_method: ["WhatsApp", "Telegram"],
        features: [...combo.tools], restrictions: [...combo.notes, "Confirm account type, device limits and provider terms before payment."],
        requirements: ["Contact SoftProPay to confirm access arrangements before payment."],
        rating: 0, review_count: 0, is_featured: false, is_verified: false, is_instant_delivery: false,
      });
      if (productError) return fail(`Could not create ${combo.title}. Earlier completed imports are listed below; retry after resolving database access.`);
      const { error: packageError } = await db.from("product_packages").insert({
        id: combo.packageId, product_id: combo.id, name: "Monthly", duration: "1 Month", price: combo.price, sort_order: 0,
      });
      if (packageError) return fail(`${combo.title} was saved as inactive because its monthly package could not be saved. Review the inactive listing before retrying.`);
      const { data: activated, error: activateError } = await db.from("products").update({ active: true }).eq("id", combo.id).eq("active", false).select("id").single();
      if (activateError || !activated) return fail(`${combo.title} has been saved but could not be activated. Review it in Products.`);
      completed.push(combo.title);
    }
    if (stealthPackages?.length) {
      completed.push("StealthWriter (already imported; kept unchanged)");
    } else {
      // Compare-and-set: never overwrite a concurrent admin edit.
      const { data: changed, error: updateError } = await db.from("products").update({
        starting_price: REQUESTED_STEALTHWRITER.price, short_description: REQUESTED_STEALTHWRITER.summary,
        description: REQUESTED_STEALTHWRITER.description,
        features: ["1 Month validity", "Up to 15 humanizations per day", "Writing readability and tone revision"],
      }).eq("id", stealth.id).eq("updated_at", stealth.updated_at).select("id").single();
      if (updateError || !changed) return fail("The combos were imported, but StealthWriter changed or could not be updated. Refresh and review before retrying.");
      const { error: monthlyError } = await db.from("product_packages").insert({
        id: REQUESTED_STEALTHWRITER.packageId, product_id: stealth.id, name: "Monthly",
        duration: "1 Month", price: 399, description: "Up to 15 humanizations per day", sort_order: 0,
      });
      if (monthlyError) return fail("StealthWriter's price and description were updated to ৳399, but its monthly package could not be saved. Retry to finish it.");
      completed.push("StealthWriter — updated existing listing");
    }
    return { ok: true, completed, message: "Import finished. See the completed list below. Previously imported listings were kept unchanged, including any later admin edits." };
  } catch {
    return fail("The import was interrupted. Some earlier items may have saved; see the completed list and refresh Products before retrying.");
  }
}
