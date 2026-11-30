import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/payment-methods")({
  ssr: false,
  component: PaymentMethodsAdmin,
});

function PaymentMethodsAdmin() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin-payment-methods"],
    queryFn: async () => {
      const { data, error } = await supabase.from("payment_methods").select("*").order("sort_order");
      if (error) throw error; return data;
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: any }) => {
      const { error } = await supabase.from("payment_methods").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-payment-methods"] }); toast.success("Saved"); },
  });

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Payment Methods</h1><p className="text-sm text-muted-foreground">Manage bKash, Nagad, Rocket and other manual payment options</p></div>

      <div className="grid gap-4 md:grid-cols-2">
        {data?.map((m) => (
          <Card key={m.id} className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold" style={{ backgroundColor: m.color ?? "#666" }}>
                  {m.name[0]}
                </div>
                <div><div className="font-semibold">{m.name}</div><div className="text-xs text-muted-foreground capitalize">{m.type}</div></div>
              </div>
              <Switch checked={m.active} onCheckedChange={(v) => update.mutate({ id: m.id, patch: { active: v } })} />
            </div>
            <div className="space-y-2">
              <Label>Number</Label>
              <Input defaultValue={m.number} onBlur={(e) => e.target.value !== m.number && update.mutate({ id: m.id, patch: { number: e.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label>Account Holder</Label>
              <Input defaultValue={m.account_holder} onBlur={(e) => e.target.value !== m.account_holder && update.mutate({ id: m.id, patch: { account_holder: e.target.value } })} />
            </div>
            <div className="space-y-2">
              <Label>Account Type</Label>
              <Input defaultValue={m.account_type} onBlur={(e) => e.target.value !== m.account_type && update.mutate({ id: m.id, patch: { account_type: e.target.value } })} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
