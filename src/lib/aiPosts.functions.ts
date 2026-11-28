import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiPostRequestSchema } from "@/lib/aiPosts";
import type { AiPostResult } from "@/lib/aiPosts.server";

export const generateAiPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => aiPostRequestSchema.parse(d))
  .handler(async ({ data, context }): Promise<AiPostResult> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) return { ok: false, error: "Only admins can write posts." };
    const { writeAiPost } = await import("@/lib/aiPosts.server");
    return writeAiPost(context.supabase, data);
  });
