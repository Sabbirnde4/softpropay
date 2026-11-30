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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Plus, Pencil, Trash2, Upload, Loader2, GripVertical } from "lucide-react";
import { formatCurrency } from "@/lib/formatCurrency";
import { DescriptionEditor } from "@/components/admin/DescriptionEditor";
import { InlinePriceEdit } from "@/components/admin/InlinePriceEdit";
import { getPriceTarget, nextAvailability } from "@/lib/inlinePrice";
import { StockToggle } from "@/components/admin/StockToggle";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { runProductDraftAutomation } from "@/lib/catalogAutomation.functions";
import { EightWordSummaries } from "@/components/admin/EightWordSummaries";
import { RequestedAiCombos } from "@/components/admin/RequestedAiCombos";

export const Route = createFileRoute("/_authenticated/admin/products")({
  ssr: false,
  component: ProductsAdmin,
});

type PackageForm = {
  id?: string;
  name: string;
  duration: string;
  price: number;
  original_price: number | null;
  account_type?: "shared" | "personal" | null;
  description: string;
  sort_order: number;
};

type ProductForm = {
  id?: string;
  slug: string;
  title: string;
  brand: string;
  category_id: string | null;
  short_description: string;
  description: string;
  starting_price: number;
  original_price: number | null;
  currency: string;
  logo_url: string;
  availability: "in_stock" | "limited" | "out_of_stock";
  region: string;
  license_type: string;
  delivery_time: string;
  supported_devices: string; // newline-separated in form
  delivery_method: string; // comma-separated
  features: string; // newline-separated
  requirements: string;
  activation_steps: string;
  restrictions: string;
  refund_policy: string;
  replacement_policy: string;
  rating: number;
  review_count: number;
  badge: string;
  is_featured: boolean;
  is_best_seller: boolean;
  is_verified: boolean;
  is_instant_delivery: boolean;
  active: boolean;
  packages: PackageForm[];
};

const empty: ProductForm = {
  slug: "",
  title: "",
  brand: "",
  category_id: null,
  short_description: "",
  description: "",
  starting_price: 0,
  original_price: null,
  currency: "BDT",
  logo_url: "",
  availability: "in_stock",
  region: "Worldwide",
  license_type: "",
  delivery_time: "Within 30 minutes",
  supported_devices: "",
  delivery_method: "WhatsApp, Telegram",
  features: "",
  requirements: "",
  activation_steps: "",
  restrictions: "",
  refund_policy: "",
  replacement_policy: "",
  rating: 5,
  review_count: 0,
  badge: "",
  is_featured: false,
  is_best_seller: false,
  is_verified: false,
  is_instant_delivery: false,
  active: true,
  packages: [],
};

const linesToArr = (s: string) =>
  s.split("\n").map((x) => x.trim()).filter(Boolean);
const commaToArr = (s: string) =>
  s.split(",").map((x) => x.trim()).filter(Boolean);
const arrToLines = (a: any) => (Array.isArray(a) ? a.join("\n") : "");
const arrToComma = (a: any) => (Array.isArray(a) ? a.join(", ") : "");

function ProductsAdmin() {
  const runDraftAutomation = useServerFn(runProductDraftAutomation);
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ProductForm>(empty);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const { data: categories } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("id, name, slug").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*, product_packages(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const saveStock = async (id: string, checked: boolean) => {
    const { error } = await supabase.from("products").update({ availability: nextAvailability(checked) }).eq("id", id);
    if (error) throw error;
    await qc.invalidateQueries({ queryKey: ["admin-products"] });
    await qc.invalidateQueries({ queryKey: ["products"] });
  };

  const savePrice = async (p: any, price: number) => {
    const target = getPriceTarget(p.product_packages);
    if (target.kind === "package") {
      const { error } = await supabase.from("product_packages").update({ price }).eq("id", target.packageId);
      if (error) throw error;
    }
    const prices = target.kind === "package"
      ? p.product_packages.map((pk: any) => (pk.id === target.packageId ? price : Number(pk.price)))
      : [price];
    const { error } = await supabase.from("products").update({ starting_price: Math.min(...prices) }).eq("id", p.id);
    if (error) throw error;
    await qc.invalidateQueries({ queryKey: ["admin-products"] });
    await qc.invalidateQueries({ queryKey: ["products"] });
  };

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

  const buildRow = (f: ProductForm) => ({
    slug: f.slug.trim(),
    title: f.title.trim(),
    brand: f.brand.trim(),
    category_id: f.category_id || null,
    short_description: f.short_description || null,
    description: f.description || null,
    starting_price: f.starting_price,
    original_price: f.original_price,
    currency: f.currency || "BDT",
    logo_url: f.logo_url || null,
    availability: f.availability,
    region: f.region || null,
    license_type: f.license_type || null,
    delivery_time: f.delivery_time || null,
    supported_devices: linesToArr(f.supported_devices),
    delivery_method: commaToArr(f.delivery_method),
    features: linesToArr(f.features),
    requirements: linesToArr(f.requirements),
    activation_steps: linesToArr(f.activation_steps),
    restrictions: linesToArr(f.restrictions),
    refund_policy: f.refund_policy || null,
    replacement_policy: f.replacement_policy || null,
    rating: f.rating,
    review_count: f.review_count,
    badge: f.badge || null,
    is_featured: f.is_featured,
    is_best_seller: f.is_best_seller,
    is_verified: f.is_verified,
    is_instant_delivery: f.is_instant_delivery,
    active: f.active,
  });

  const syncPackages = async (productId: string, packages: PackageForm[]) => {
    // Fetch existing to compute deletes
    const { data: existing, error: exErr } = await supabase
      .from("product_packages")
      .select("id")
      .eq("product_id", productId);
    if (exErr) throw exErr;
    const existingIds = new Set((existing ?? []).map((p) => p.id));
    const keepIds = new Set(packages.filter((p) => p.id).map((p) => p.id as string));
    const toDelete = [...existingIds].filter((id) => !keepIds.has(id));
    if (toDelete.length) {
      const { error } = await supabase.from("product_packages").delete().in("id", toDelete);
      if (error) throw error;
    }
    for (let i = 0; i < packages.length; i++) {
      const p = packages[i];
      const row = {
        product_id: productId,
        name: p.name.trim() || "Standard",
        duration: p.duration || "",
        price: Number(p.price) || 0,
        original_price: p.original_price != null ? Number(p.original_price) : null,
        account_type: p.account_type ?? null,
        description: p.description || null,
        sort_order: i,
      };
      if (p.id) {
        const { error } = await supabase.from("product_packages").update(row).eq("id", p.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("product_packages").insert(row);
        if (error) throw error;
      }
    }
    // Ensure product.starting_price reflects cheapest package
    if (packages.length) {
      const cheapest = [...packages].sort((a, b) => a.price - b.price)[0];
      const { error } = await supabase
        .from("products")
        .update({
          starting_price: cheapest.price,
          original_price: cheapest.original_price ?? null,
        })
        .eq("id", productId);
      if (error) throw error;
    }
  };

  const save = useMutation({
    mutationFn: async (f: ProductForm) => {
      if (!f.slug || !f.title) throw new Error("Slug and title are required");
      const row = buildRow(f);
      let productId = f.id;
      if (f.id) {
        const { error } = await supabase.from("products").update(row).eq("id", f.id);
        if (error) throw error;
      } else {
        const { data: inserted, error } = await supabase
          .from("products")
          .insert(row)
          .select("id")
          .single();
        if (error) throw error;
        productId = inserted!.id;
      }
      if (productId) await syncPackages(productId, f.packages);
      return productId;
    },
    onSuccess: (productId) => {
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["product"] });
      setOpen(false); setForm(empty);
      toast.success("Product saved");
      if (productId) void runDraftAutomation({ data: { productId } }).then((result) => {
        if (!result.ok) toast.warning(`Product saved. ${result.message}`);
        else if (result.created) {
          toast.success(result.message);
          void qc.invalidateQueries({ queryKey: ["admin-posts"] });
        }
      }).catch(() => toast.warning("Product saved, but its guide draft could not be prepared. Retry from Posts."));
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
    const pkgs: PackageForm[] = (p.product_packages ?? [])
      .slice()
      .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      .map((pk: any) => ({
        id: pk.id,
        name: pk.name,
        duration: pk.duration ?? "",
        price: Number(pk.price),
        original_price: pk.original_price != null ? Number(pk.original_price) : null,
        account_type: pk.account_type ?? null,
        description: pk.description ?? "",
        sort_order: pk.sort_order ?? 0,
      }));
    setForm({
      id: p.id,
      slug: p.slug,
      title: p.title,
      brand: p.brand ?? "",
      category_id: p.category_id ?? null,
      short_description: p.short_description ?? "",
      description: p.description ?? "",
      starting_price: Number(p.starting_price),
      original_price: p.original_price != null ? Number(p.original_price) : null,
      currency: p.currency ?? "BDT",
      logo_url: p.logo_url ?? "",
      availability: p.availability ?? "in_stock",
      region: p.region ?? "Worldwide",
      license_type: p.license_type ?? "",
      delivery_time: p.delivery_time ?? "",
      supported_devices: arrToLines(p.supported_devices),
      delivery_method: arrToComma(p.delivery_method),
      features: arrToLines(p.features),
      requirements: arrToLines(p.requirements),
      activation_steps: arrToLines(p.activation_steps),
      restrictions: arrToLines(p.restrictions),
      refund_policy: p.refund_policy ?? "",
      replacement_policy: p.replacement_policy ?? "",
      rating: Number(p.rating ?? 5),
      review_count: Number(p.review_count ?? 0),
      badge: p.badge ?? "",
      is_featured: !!p.is_featured,
      is_best_seller: !!p.is_best_seller,
      is_verified: !!p.is_verified,
      is_instant_delivery: !!p.is_instant_delivery,
      active: !!p.active,
      packages: pkgs,
    });
    setOpen(true);
  };

  const addPackage = () =>
    setForm((f) => ({
      ...f,
      packages: [
        ...f.packages,
        { name: "", duration: "", price: 0, original_price: null, description: "", sort_order: f.packages.length },
      ],
    }));
  const updatePackage = (idx: number, patch: Partial<PackageForm>) =>
    setForm((f) => ({
      ...f,
      packages: f.packages.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    }));
  const removePackage = (idx: number) =>
    setForm((f) => ({ ...f, packages: f.packages.filter((_, i) => i !== idx) }));
  const movePackage = (idx: number, dir: -1 | 1) =>
    setForm((f) => {
      const next = [...f.packages];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return f;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...f, packages: next };
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-sm text-muted-foreground">Full catalog control — every field the storefront uses</p>
        </div>
        <RequestedAiCombos />
        <EightWordSummaries products={products ?? []} />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button onClick={openNew}><Plus className="w-4 h-4 mr-2" /> Add Product</Button></DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{form.id ? "Edit Product" : "New Product"}</DialogTitle></DialogHeader>

            <Tabs defaultValue="basics" className="w-full">
              <TabsList className="grid grid-cols-4 w-full">
                <TabsTrigger value="basics">Basics</TabsTrigger>
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="packages">Packages</TabsTrigger>
                <TabsTrigger value="flags">Media & Flags</TabsTrigger>
              </TabsList>

              {/* BASICS */}
              <TabsContent value="basics" className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="space-y-2"><Label>Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
                <div className="space-y-2"><Label>Slug *</Label><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="e.g. chatgpt-plus" /></div>
                <div className="space-y-2"><Label>Brand</Label><Input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={form.category_id ?? "__none"} onValueChange={(v) => setForm({ ...form, category_id: v === "__none" ? null : v })}>
                    <SelectTrigger><SelectValue placeholder="Choose category" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none">Uncategorized</SelectItem>
                      {categories?.map((c: any) => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Short description</Label>
                  <Textarea rows={2} value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} placeholder="One-line pitch shown on cards" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Full description</Label>
                  <DescriptionEditor value={form.description} onChange={(v) => setForm({ ...form, description: v })} />
                  <p className="text-xs text-muted-foreground">Use the toolbar for bold text, headings and lists — switch to Preview to see exactly what customers see.</p>
                </div>
                <div className="space-y-2"><Label>Starting price (BDT)</Label><Input type="number" inputMode="decimal" value={form.starting_price} onChange={(e) => setForm({ ...form, starting_price: Number(e.target.value) })} /></div>
                <div className="space-y-2"><Label>Original price (optional)</Label><Input type="number" inputMode="decimal" value={form.original_price ?? ""} onChange={(e) => setForm({ ...form, original_price: e.target.value ? Number(e.target.value) : null })} /></div>
                <p className="md:col-span-2 text-xs text-muted-foreground">Tip: Once you add packages below, the cheapest package overrides these prices on the storefront.</p>
              </TabsContent>

              {/* DETAILS */}
              <TabsContent value="details" className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Availability</Label>
                  <Select value={form.availability} onValueChange={(v: any) => setForm({ ...form, availability: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in_stock">In stock</SelectItem>
                      <SelectItem value="limited">Limited</SelectItem>
                      <SelectItem value="out_of_stock">Out of stock</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Delivery time</Label><Input value={form.delivery_time} onChange={(e) => setForm({ ...form, delivery_time: e.target.value })} placeholder="e.g. Within 30 minutes" /></div>
                <div className="space-y-2"><Label>Region</Label><Input value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} /></div>
                <div className="space-y-2"><Label>License type</Label><Input value={form.license_type} onChange={(e) => setForm({ ...form, license_type: e.target.value })} placeholder="e.g. Lifetime, 1 Year, Subscription" /></div>
                <div className="space-y-2 md:col-span-2"><Label>Delivery methods (comma separated)</Label><Input value={form.delivery_method} onChange={(e) => setForm({ ...form, delivery_method: e.target.value })} placeholder="WhatsApp, Telegram, Email" /></div>
                <div className="space-y-2 md:col-span-2"><Label>Supported devices (one per line)</Label><Textarea rows={3} value={form.supported_devices} onChange={(e) => setForm({ ...form, supported_devices: e.target.value })} placeholder={"Windows\nmacOS\niOS\nAndroid"} /></div>
                <div className="space-y-2 md:col-span-2"><Label>Features (one per line)</Label><Textarea rows={4} value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} /></div>
                <div className="space-y-2 md:col-span-2"><Label>Requirements (one per line)</Label><Textarea rows={3} value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} /></div>
                <div className="space-y-2 md:col-span-2"><Label>Activation steps (one per line)</Label><Textarea rows={3} value={form.activation_steps} onChange={(e) => setForm({ ...form, activation_steps: e.target.value })} /></div>
                <div className="space-y-2 md:col-span-2"><Label>Restrictions (one per line)</Label><Textarea rows={2} value={form.restrictions} onChange={(e) => setForm({ ...form, restrictions: e.target.value })} /></div>
                <div className="space-y-2 md:col-span-2"><Label>Refund policy</Label><Textarea rows={2} value={form.refund_policy} onChange={(e) => setForm({ ...form, refund_policy: e.target.value })} /></div>
                <div className="space-y-2 md:col-span-2"><Label>Replacement policy</Label><Textarea rows={2} value={form.replacement_policy} onChange={(e) => setForm({ ...form, replacement_policy: e.target.value })} /></div>
              </TabsContent>

              {/* PACKAGES */}
              <TabsContent value="packages" className="mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Pricing packages</p>
                    <p className="text-xs text-muted-foreground">Add every plan/duration you offer. The cheapest becomes the card price.</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={addPackage}><Plus className="w-4 h-4 mr-1" /> Add package</Button>
                </div>
                {form.packages.length === 0 && (
                  <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                    No packages yet. Add at least one so customers can pick a plan.
                  </div>
                )}
                {form.packages.map((p, idx) => (
                  <Card key={idx} className="p-3">
                    <div className="flex items-start gap-2">
                      <div className="flex flex-col items-center pt-2">
                        <button type="button" onClick={() => movePackage(idx, -1)} className="text-muted-foreground hover:text-foreground text-xs">▲</button>
                        <GripVertical className="w-3 h-3 text-muted-foreground/50" />
                        <button type="button" onClick={() => movePackage(idx, 1)} className="text-muted-foreground hover:text-foreground text-xs">▼</button>
                      </div>
                      <div className="flex-1 grid gap-3 md:grid-cols-2">
                        <div className="space-y-1"><Label className="text-xs">Name</Label><Input value={p.name} onChange={(e) => updatePackage(idx, { name: e.target.value })} placeholder="e.g. 1 Month" /></div>
                        <div className="space-y-1"><Label className="text-xs">Duration label</Label><Input value={p.duration} onChange={(e) => updatePackage(idx, { duration: e.target.value })} placeholder="e.g. 30 days" /></div>
                        <div className="space-y-1"><Label className="text-xs">Price (BDT)</Label><Input type="number" inputMode="decimal" value={p.price} onChange={(e) => updatePackage(idx, { price: Number(e.target.value) })} /></div>
                        <div className="space-y-1"><Label className="text-xs">Original price</Label><Input type="number" inputMode="decimal" value={p.original_price ?? ""} onChange={(e) => updatePackage(idx, { original_price: e.target.value ? Number(e.target.value) : null })} /></div>
                        <div className="space-y-1"><Label className="text-xs" htmlFor={`pkg-acct-${idx}`}>Account type</Label><select id={`pkg-acct-${idx}`} className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm" value={p.account_type ?? ""} onChange={(e) => updatePackage(idx, { account_type: e.target.value === "shared" || e.target.value === "personal" ? e.target.value : null })}><option value="">Not stated</option><option value="personal">Personal</option><option value="shared">Shared</option></select></div>
                        <div className="space-y-1 md:col-span-2"><Label className="text-xs">Description</Label><Input value={p.description} onChange={(e) => updatePackage(idx, { description: e.target.value })} placeholder="Optional note" /></div>
                      </div>
                      <Button type="button" size="icon" variant="ghost" className="text-destructive" onClick={() => removePackage(idx)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </TabsContent>

              {/* MEDIA & FLAGS */}
              <TabsContent value="flags" className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label>Product image</Label>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-24 rounded-lg border bg-muted flex items-center justify-center overflow-hidden shrink-0">
                      {form.logo_url ? (
                        <img src={form.logo_url} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                      ) : (
                        <Upload className="w-6 h-6 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 flex items-center gap-2 flex-wrap">
                      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
                      <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
                        {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                        {form.logo_url ? "Replace image" : "Upload image"}
                      </Button>
                      {form.logo_url && (
                        <Button type="button" variant="ghost" size="sm" onClick={() => setForm({ ...form, logo_url: "" })}>Remove</Button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">PNG, JPG, WEBP or SVG — max 5MB. Wide 16:9 works best.</p>
                </div>
                <div className="space-y-2"><Label>Badge text (optional)</Label><Input value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} placeholder="e.g. Best value" /></div>
                <div className="space-y-2"><Label>Currency</Label><Input value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} /></div>
                <div className="space-y-2"><Label>Rating (0–5)</Label><Input type="number" step="0.1" min="0" max="5" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} /></div>
                <div className="space-y-2"><Label>Review count</Label><Input type="number" min="0" value={form.review_count} onChange={(e) => setForm({ ...form, review_count: Number(e.target.value) })} /></div>

                <Separator className="md:col-span-2 my-1" />
                <div className="md:col-span-2 grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2"><Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} /><Label>Active (visible)</Label></div>
                  <div className="flex items-center gap-2"><Switch checked={form.is_featured} onCheckedChange={(v) => setForm({ ...form, is_featured: v })} /><Label>Featured</Label></div>
                  <div className="flex items-center gap-2"><Switch checked={form.is_best_seller} onCheckedChange={(v) => setForm({ ...form, is_best_seller: v })} /><Label>Best seller</Label></div>
                  <div className="flex items-center gap-2"><Switch checked={form.is_verified} onCheckedChange={(v) => setForm({ ...form, is_verified: v })} /><Label>Verified</Label></div>
                  <div className="flex items-center gap-2"><Switch checked={form.is_instant_delivery} onCheckedChange={(v) => setForm({ ...form, is_instant_delivery: v })} /><Label>Instant delivery</Label></div>
                </div>
              </TabsContent>
            </Tabs>

            <DialogFooter className="mt-4">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={() => save.mutate(form)} disabled={save.isPending}>
                {save.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving…</> : "Save product"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="text-left text-muted-foreground border-b bg-muted/50">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Brand</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Packages</th>
                <th className="py-3 px-4">In stock</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4"></th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">Loading…</td></tr>}
              {products?.map((p: any) => (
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
                  <td className="py-3 px-4"><InlinePriceEdit value={Number(p.starting_price)} label={p.title} onSave={(v) => savePrice(p, v)} /></td>
                  <td className="py-3 px-4">{p.product_packages?.length ?? 0}</td>
                  <td className="py-3 px-4"><StockToggle availability={p.availability} label={p.title} onSave={(c) => saveStock(p.id, c)} /></td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${p.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                      {p.active ? "Active" : "Inactive"}
                    </span>
                    {p.availability === "out_of_stock" && <span className="ml-1 text-xs px-2 py-1 rounded-full bg-red-100 text-red-700">Stock out</span>}
                    {p.is_featured && <span className="ml-1 text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700">Featured</span>}
                    {p.is_best_seller && <span className="ml-1 text-xs px-2 py-1 rounded-full bg-rose-100 text-rose-700">Best</span>}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(p)}><Pencil className="w-4 h-4" /></Button>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { if (confirm("Delete this product?")) del.mutate(p.id); }}><Trash2 className="w-4 h-4" /></Button>
                  </td>
                </tr>
              ))}
              {products && products.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">No products yet</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
