import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

export const Route = createFileRoute("/api/public/cron/ai-post")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = await authenticateCronRequest(request);
        if (denied) return denied;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const now = new Date();
        const { data: state } = await supabaseAdmin.from("ai_post_autopilot").select("*").eq("id", 1).maybeSingle();
        if (!state?.enabled) return Response.json({ skipped: "disabled" });
        if (state.paused_reason) return Response.json({ skipped: "paused" });
        // Single-flight lease: only one run at a time.
        const { data: lease } = await supabaseAdmin.from("ai_post_autopilot")
          .update({ locked_until: new Date(now.getTime() + 10 * 60_000).toISOString() })
          .eq("id", 1).or(`locked_until.is.null,locked_until.lt.${now.toISOString()}`).select("id");
        if (!lease?.length) return Response.json({ skipped: "locked" });
        const { writeAiPost } = await import("@/lib/aiPosts.server");
        // Bounded: exactly one post per run.
        const result = await writeAiPost(supabaseAdmin, { kind: "auto", productIds: [], categoryId: null });
        const pause = !result.ok && (result.gatewayCode === "payment_required" || result.gatewayCode === "permission_denied") ? result.error : null;
        await supabaseAdmin.from("ai_post_autopilot").update({
          locked_until: null, last_run_at: now.toISOString(), updated_at: now.toISOString(),
          last_result: result.ok ? `Published: ${result.title}` : result.error, paused_reason: pause,
        }).eq("id", 1);
        return Response.json({ ok: result.ok });
      },
    },
  },
});
