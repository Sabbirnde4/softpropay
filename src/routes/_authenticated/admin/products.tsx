import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Upload, Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/formatCurrency";
import { useState, useRef } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/products")({
  ssr: false,
  component: ProductsAdmin,
});

type ProductForm = {
  id?: string;
  slug: string;
  title: string;
  brand: string;
  short_description: string;
  starting_price: number;
  original_price: number | null;
  logo_url: string;
  is_featured: boolean;
  active: boolean;
};

const empty: ProductForm = {
  slug: "",
  title: "",
  brand: "",
  short_description: "",
  starting_price: 0,
  original_price: null,
  logo_url: "",
  is_featured: false,
  active: true,
};

function ProductsAdmin() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ProductForm>(empty);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Max 5MB"); return; }
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "png";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("product-images")
        .upload(path, file, { cacheControl: "31536000", upsert: false });
      if (upErr) throw upErr;
      const { data, error } = await supabase.storage
        .from("product-images")
        .createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (error) throw error;
      setForm((f) => ({ ...f, logo_url: data.signedUrl }));
      toast.success("Image uploaded");
    } catch (e: any) {
      toast.error(e.message ?? "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const { data: products, isLoading } = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const syncCheapestPackage = async (productId: string, price: number, originalPrice: number | null) => {
    const { data: pkgs, error } = await supabase
      .from("product_packages")
      .select("id, price")
      .eq("product_id", productId)
      .order("price", { ascending: true })
      .limit(1);
    if (error) throw error;
    const cheapest = pkgs?.[0];
    if (!cheapest) return; // no packages — frontend will fall back to starting_price
    const { error: upErr } = await supabase
      .from("product_packages")
      .update({ price, original_price: originalPrice })
      .eq("id", cheapest.id);
    if (upErr) throw upErr;
  };

  const save = useMutation({
    mutationFn: async (f: ProductForm) => {
      if (f.id) {
        const { error } = await supabase.from("products").update({
          slug: f.slug, title: f.title, brand: f.brand,
          short_description: f.short_description, starting_price: f.starting_price,
          original_price: f.original_price, logo_url: f.logo_url,
          is_featured: f.is_featured, active: f.active,
        }).eq("id", f.id);
        if (error) throw error;
        await syncCheapestPackage(f.id, f.starting_price, f.original_price);
      } else {
        const { data: inserted, error } = await supabase.from("products").insert({
          slug: f.slug, title: f.title, brand: f.brand,
          short_description: f.short_description, starting_price: f.starting_price,
          original_price: f.original_price, logo_url: f.logo_url,
          is_featured: f.is_featured, active: f.active,
        }).select("id").single();
        if (error) throw error;
        if (inserted?.id) await syncCheapestPackage(inserted.id, f.starting_price, f.original_price);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["product"] });
      setOpen(false); setForm(empty);
      toast.success("Product saved");
    },
    onError: (e: Error) => toast.error(e.message),
  });


  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-products"] }); toast.success("Deleted"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const openNew = () => { setForm(empty); setOpen(true); };
  const openEdit = (p: any) => {
    setForm({
      id: p.id, slug: p.slug, title: p.title, brand: p.brand ?? "",
      short_description: p.short_description ?? "", starting_price: Number(p.starting_price),
      original_price: p.original_price ? Number(p.original_price) : null,
      logo_url: p.logo_url ?? "", is_featured: p.is_featured, active: p.active,
    });
    setOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-sm text-muted-foreground">Manage your catalog</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button onClick={openNew}><Plus className="w-4 h-4 mr-2" /> Add Product</Button></DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{form.id ? "Edit Product" : "New Product"}</DialogTitle></DialogHeader>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
              <div className="space-y-2"><Label>Slug</Label><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></div>
              <div className="space-y-2"><Label>Brand</Label><Input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></div>
              <div className="space-y-2 md:col-span-2">
                <Label>Product Image</Label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-lg border bg-muted flex items-center justify-center overflow-hidden shrink-0">
                    {form.logo_url ? (
                      <img src={form.logo_url} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                    ) : (
                      <Upload className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
                    />
                    <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
                      {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                      {form.logo_url ? "Replace image" : "Upload image"}
                    </Button>
                    {form.logo_url && (
                      <Button type="button" variant="ghost" size="sm" onClick={() => setForm({ ...form, logo_url: "" })}>
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">PNG, JPG, or SVG. Max 5MB.</p>
              </div>
              <div className="space-y-2"><Label>Starting Price (BDT)</Label><Input type="number" value={form.starting_price} onChange={(e) => setForm({ ...form, starting_price: Number(e.target.value) })} /></div>
              <div className="space-y-2"><Label>Original Price (optional)</Label><Input type="number" value={form.original_price ?? ""} onChange={(e) => setForm({ ...form, original_price: e.target.value ? Number(e.target.value) : null })} /></div>
              <div className="space-y-2 md:col-span-2"><Label>Short Description</Label><Textarea value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} /></div>
              <div className="flex items-center gap-2"><Switch checked={form.is_featured} onCheckedChange={(v) => setForm({ ...form, is_featured: v })} /><Label>Featured</Label></div>
              <div className="flex items-center gap-2"><Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} /><Label>Active</Label></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={() => save.mutate(form)} disabled={save.isPending}>{save.isPending ? "Saving…" : "Save"}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-muted-foreground border-b bg-muted/50">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Brand</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4"></th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">Loading…</td></tr>}
              {products?.map((p) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                        {p.logo_url?.startsWith("http") || p.logo_url?.startsWith("/") ? (
                          <img src={p.logo_url} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xl">{p.logo_url || "📦"}</span>
                        )}
                      </div>
                      <div>
                        <div className="font-medium">{p.title}</div>
                        <div className="text-xs text-muted-foreground">{p.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">{p.brand}</td>
                  <td className="py-3 px-4">{formatCurrency(Number(p.starting_price))}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${p.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                      {p.active ? "Active" : "Inactive"}
                    </span>
                    {p.is_featured && <span className="ml-2 text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700">Featured</span>}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(p)}><Pencil className="w-4 h-4" /></Button>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { if (confirm("Delete this product?")) del.mutate(p.id); }}><Trash2 className="w-4 h-4" /></Button>
                  </td>
                </tr>
              ))}
              {products && products.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">No products yet</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
