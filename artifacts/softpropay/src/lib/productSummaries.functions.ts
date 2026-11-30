import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { countSummaryWords, eightWordSummaries } from "@/data/eightWordSummaries";

export const saveEightWordSummaries = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.array(z.object({
    id: z.string().uuid(), before: z.string().nullable(),
  })).min(1).max(100).parse(data))
  .handler(async ({ context, data }) => {
    const { data: admin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (error || !admin) return { ok: false, updated: 0, skipped: data.length, message: "Only admins can update product summaries." };
    let updated = 0;
    let skipped = 0;
    for (const item of data) {
      const summary = eightWordSummaries[item.id];
      if (!summary || countSummaryWords(summary) !== 8) { skipped++; continue; }
      // Optimistic comparison: do not overwrite another editor's newer summary.
      let query = context.supabase.from("products").update({ short_description: summary }).eq("id", item.id);
      query = item.before === null ? query.is("short_description", null) : query.eq("short_description", item.before);
      const { data: saved, error: saveError } = await query.select("id");
      if (saveError) return { ok: false, updated, skipped: data.length - updated, message: `Saved ${updated} summaries before a database error. Remaining products were not changed. Refresh and retry.` };
      if (saved?.length) updated++;
      else skipped++;
    }
    return { ok: true, updated, skipped, message: `Saved ${updated} eight-word summaries.${skipped ? ` Skipped ${skipped} changed or unavailable products; refresh before retrying.` : ""} Detailed descriptions were not changed.` };
  });
