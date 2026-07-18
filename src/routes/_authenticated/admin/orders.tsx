import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/formatCurrency";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "./index";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useState } from "react";
import { toast } from "sonner";
import { Eye, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/orders")({
  ssr: false,
  component: OrdersAdmin,
});

function OrdersAdmin() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState<any | null>(null);

  const { data: orders, isLoading } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("orders").update({ status: status as any }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-orders"] }); toast.success("Status updated"); },
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("orders").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-orders"] }); toast.success("Deleted"); },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Orders</h1>
        <p className="text-sm text-muted-foreground">Manage customer orders</p>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-muted-foreground border-b bg-muted/50">
              <tr>
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4"></th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">Loading…</td></tr>}
              {orders?.map((o) => (
                <tr key={o.id} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="py-3 px-4 font-mono text-xs">{o.order_reference}</td>
                  <td className="py-3 px-4">{o.customer_name}</td>
                  <td className="py-3 px-4">{o.phone}</td>
                  <td className="py-3 px-4">{formatCurrency(Number(o.total_amount))}</td>
                  <td className="py-3 px-4">
                    <Select value={o.status} onValueChange={(v) => updateStatus.mutate({ id: o.id, status: v })}>
                      <SelectTrigger className="w-32 h-8"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <Button size="sm" variant="ghost" onClick={() => setSelected(o)}><Eye className="w-4 h-4" /></Button>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { if (confirm("Delete order?")) del.mutate(o.id); }}><Trash2 className="w-4 h-4" /></Button>
                  </td>
                </tr>
              ))}
              {orders && orders.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">No orders yet</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Order {selected?.order_reference}</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><div className="text-muted-foreground">Customer</div><div className="font-medium">{selected.customer_name}</div></div>
                <div><div className="text-muted-foreground">Phone</div><div className="font-medium">{selected.phone}</div></div>
                <div><div className="text-muted-foreground">Email</div><div className="font-medium">{selected.email || "—"}</div></div>
                <div><div className="text-muted-foreground">Delivery</div><div className="font-medium capitalize">{selected.delivery_method}</div></div>
                <div><div className="text-muted-foreground">Payment</div><div className="font-medium">{selected.payment_method || "—"}</div></div>
                <div><div className="text-muted-foreground">TxnID</div><div className="font-medium">{selected.txn_id || "—"}</div></div>
              </div>
              {selected.note && <div><div className="text-muted-foreground">Note</div><div>{selected.note}</div></div>}
              <div className="border-t pt-3">
                <div className="text-muted-foreground mb-2">Items</div>
                {selected.order_items?.map((it: any) => (
                  <div key={it.id} className="flex justify-between py-1">
                    <div>{it.title} {it.package_name && `— ${it.package_name}`} × {it.quantity}</div>
                    <div>{formatCurrency(Number(it.unit_price) * it.quantity)}</div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between border-t pt-3 font-semibold">
                <div>Total</div><div>{formatCurrency(Number(selected.total_amount))}</div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
