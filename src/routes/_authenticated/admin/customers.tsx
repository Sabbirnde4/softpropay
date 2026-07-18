import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/formatCurrency";

export const Route = createFileRoute("/_authenticated/admin/customers")({
  ssr: false,
  component: CustomersAdmin,
});

function CustomersAdmin() {
  const { data: customers, isLoading } = useQuery({
    queryKey: ["admin-customers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("customer_name, phone, email, total_amount, status");
      if (error) throw error;
      const map = new Map<string, { name: string; phone: string; email: string | null; orders: number; spent: number }>();
      for (const o of data ?? []) {
        const key = o.phone;
        const cur = map.get(key) ?? { name: o.customer_name, phone: o.phone, email: o.email, orders: 0, spent: 0 };
        cur.orders += 1;
        if (o.status === "paid" || o.status === "delivered") cur.spent += Number(o.total_amount);
        map.set(key, cur);
      }
      return Array.from(map.values()).sort((a, b) => b.spent - a.spent);
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Customers</h1>
        <p className="text-sm text-muted-foreground">Everyone who has placed an order</p>
      </div>
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-muted-foreground border-b bg-muted/50">
              <tr>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Orders</th>
                <th className="py-3 px-4">Spent</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">Loading…</td></tr>}
              {customers?.map((c) => (
                <tr key={c.phone} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="py-3 px-4 font-medium">{c.name}</td>
                  <td className="py-3 px-4">{c.phone}</td>
                  <td className="py-3 px-4">{c.email || "—"}</td>
                  <td className="py-3 px-4">{c.orders}</td>
                  <td className="py-3 px-4">{formatCurrency(c.spent)}</td>
                </tr>
              ))}
              {customers && customers.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">No customers yet</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
