import { createFileRoute, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/admin/AdminShell";

export const Route = createFileRoute("/_authenticated/admin")({
  ssr: false,
  beforeLoad: async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) throw redirect({ to: "/auth" });
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roles) {
      // Try to auto-claim first admin
      const { data: claimed } = await supabase.rpc("claim_first_admin");
      if (!claimed) {
        throw redirect({ to: "/", search: {} as never });
      }
    }
    return { user: userData.user };
  },
  component: AdminShell,
});
