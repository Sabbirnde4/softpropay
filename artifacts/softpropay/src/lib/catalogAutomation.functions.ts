import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const runProductDraftAutomation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ productId: z.string().uuid().optional() }).parse(data))
  .handler(async ({ context, data }) => {
    const { data: admin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (error || !admin) return { ok: false, message: "Only admins can run product draft automation." };
    const { runCatalogAutomation } = await import("@/lib/catalogAutomation.server");
    return runCatalogAutomation(context.supabase, { force: true, productId: data.productId });
  });

export const getAutomationConnection = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: admin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (error || !admin) return { ready: false, message: "Only admins can check automation." };
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data, error: connectionError } = await supabaseAdmin.from("ai_post_autopilot").select("id").eq("id", 1).maybeSingle();
      return connectionError || !data
        ? { ready: false, message: "Background drafting is unavailable: check the server database credentials and automation settings. Admin-triggered runs use your signed-in access." }
        : { ready: true, message: "Background drafting is connected. Checks run while the web server is active; a sleeping server does not wake itself." };
    } catch {
      return { ready: false, message: "Background drafting is unavailable: server database setup is incomplete." };
    }
  });
