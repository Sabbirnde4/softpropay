import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

export const Route = createFileRoute("/api/public/cron/ai-post")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = await authenticateCronRequest(request);
        if (denied) return denied;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { runCatalogAutomation } = await import("@/lib/catalogAutomation.server");
        const result = await runCatalogAutomation(supabaseAdmin);
        return Response.json(result, { status: result.ok ? 200 : 503 });
      },
    },
  },
});
