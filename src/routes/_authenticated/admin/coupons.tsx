import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/coupons")({
  ssr: false,
  component: CouponsAdmin,
});

function CouponsAdmin() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ code: "", discount_type: "percent" as "percent" | "fixed", discount_value: 10, min_order: 0, max_uses: null as number | null, active: true });

  const { data } = useQuery({
    queryKey: ["admin-coupons"],
    queryFn: async () => {
      const { data, error } = await supabase.from("coupons").select("*").order("created_at", { ascending: false });
      if (error) throw error; return data;
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("coupons").insert({ ...form, code: form.code.toUpperCase() });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-coupons"] }); setOpen(false); toast.success("Coupon created"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("coupons").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-coupons"] }); toast.success("Deleted"); },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Coupons</h1><p className="text-sm text-muted-foreground">Discount codes</p></div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" /> New Coupon</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Coupon</DialogTitle></DialogHeader>
            <div className="grid gap-4">
              <div className="space-y-2"><Label>Code</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="SAVE10" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2"><Label>Type</Label>
                  <Select value={form.discount_type} onValueChange={(v: "percent" | "fixed") => setForm({ ...form, discount_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="percent">Percent %</SelectItem><SelectItem value="fixed">Fixed BDT</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Value</Label><Input type="number" value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: Number(e.target.value) })} /></div>
              </div>
              <div className="space-y-2"><Label>Minimum Order (BDT)</Label><Input type="number" value={form.min_order} onChange={(e) => setForm({ ...form, min_order: Number(e.target.value) })} /></div>
              <div className="space-y-2"><Label>Max Uses (blank = unlimited)</Label><Input type="number" value={form.max_uses ?? ""} onChange={(e) => setForm({ ...form, max_uses: e.target.value ? Number(e.target.value) : null })} /></div>
              <div className="flex items-center gap-2"><Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} /><Label>Active</Label></div>
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={() => save.mutate()} disabled={save.isPending}>Save</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-muted-foreground border-b bg-muted/50">
              <tr><th className="py-3 px-4">Code</th><th className="py-3 px-4">Discount</th><th className="py-3 px-4">Min Order</th><th className="py-3 px-4">Used</th><th className="py-3 px-4">Status</th><th></th></tr>
            </thead>
            <tbody>
              {data?.map((c) => (
                <tr key={c.id} className="border-b last:border-0">
                  <td className="py-3 px-4 font-mono font-semibold">{c.code}</td>
                  <td className="py-3 px-4">{c.discount_type === "percent" ? `${c.discount_value}%` : `৳${c.discount_value}`}</td>
                  <td className="py-3 px-4">৳{c.min_order}</td>
                  <td className="py-3 px-4">{c.used_count}{c.max_uses ? ` / ${c.max_uses}` : ""}</td>
                  <td className="py-3 px-4"><span className={`text-xs px-2 py-1 rounded-full ${c.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100"}`}>{c.active ? "Active" : "Inactive"}</span></td>
                  <td className="py-3 px-4 text-right"><Button size="sm" variant="ghost" className="text-destructive" onClick={() => { if (confirm("Delete coupon?")) del.mutate(c.id); }}><Trash2 className="w-4 h-4" /></Button></td>
                </tr>
              ))}
              {data && data.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">No coupons yet</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
