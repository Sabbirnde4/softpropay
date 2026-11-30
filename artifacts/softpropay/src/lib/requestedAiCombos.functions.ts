import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const saveRequestedAiCombos = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { importRequestedAiCombos } = await import("@/lib/requestedAiCombos.server");
    return importRequestedAiCombos(context.supabase);
  });
