import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  ssr: false,
  component: SettingsAdmin,
});

function SettingsAdmin() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["site-settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
      if (error) throw error; return data;
    },
  });

  const [form, setForm] = useState<any>({});
  useEffect(() => { if (data) setForm(data); }, [data]);

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("site_settings").update({
        site_name: form.site_name, tagline: form.tagline,
        support_phone: form.support_phone, support_email: form.support_email,
        whatsapp_number: form.whatsapp_number, telegram_username: form.telegram_username,
        facebook_url: form.facebook_url, instagram_url: form.instagram_url,
        announcement: form.announcement, hero_headline: form.hero_headline,
        hero_subheadline: form.hero_subheadline,
      }).eq("id", 1);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["site-settings"] }); toast.success("Settings saved"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const fields: Array<[string, string, boolean?]> = [
    ["site_name", "Site Name"],
    ["tagline", "Tagline"],
    ["support_phone", "Support Phone"],
    ["support_email", "Support Email"],
    ["whatsapp_number", "WhatsApp Number"],
    ["telegram_username", "Telegram Username"],
    ["facebook_url", "Facebook URL"],
    ["instagram_url", "Instagram URL"],
    ["hero_headline", "Hero Headline"],
    ["announcement", "Announcement Bar", true],
    ["hero_subheadline", "Hero Subheadline", true],
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <div><h1 className="text-2xl font-bold">Settings</h1><p className="text-sm text-muted-foreground">Site-wide branding and contact info</p></div>

      <Card className="p-6 grid gap-4 md:grid-cols-2">
        {fields.map(([k, label, isLong]) => (
          <div key={k} className={`space-y-2 ${isLong ? "md:col-span-2" : ""}`}>
            <Label>{label}</Label>
            {isLong ? (
              <Textarea value={form[k] ?? ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            ) : (
              <Input value={form[k] ?? ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            )}
          </div>
        ))}
        <div className="md:col-span-2">
          <Button onClick={() => save.mutate()} disabled={save.isPending}>{save.isPending ? "Saving…" : "Save Changes"}</Button>
        </div>
      </Card>
    </div>
  );
}
