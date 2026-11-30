import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Sparkles, Plus, Pencil, Trash2, Upload, Loader2, ExternalLink, ArrowUp, ArrowDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DescriptionEditor } from "@/components/admin/DescriptionEditor";
import { useServerFn } from "@tanstack/react-start";
import { generateAiPost } from "@/lib/aiPosts.functions";
import { getAutomationConnection, runProductDraftAutomation } from "@/lib/catalogAutomation.functions";
import { slugify, metaLengthStatus, cleanFaqs, META_MIN, META_MAX, type PostFaq } from "@/lib/posts";

export const Route = createFileRoute("/_authenticated/admin/posts")({
  ssr: false,
  component: PostsAdmin,
});

type Form = {
  id?: string; title: string; slug: string; slugTouched: boolean; question: string; direct_answer: string;
  body: string; faqs: PostFaq[]; meta_description: string; cover_url: string; topic: string; author: string;
  related_product_ids: string[]; status: "draft" | "published"; published_at: string | null;
};

const empty: Form = {
  title: "", slug: "", slugTouched: false, question: "", direct_answer: "", body: "", faqs: [],
  meta_description: "", cover_url: "", topic: "", author: "SoftProPay Team", related_product_ids: [],
  status: "draft", published_at: null,
};

function PostsAdmin() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Form>(empty);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiKind, setAiKind] = useState<"auto" | "product_guide" | "price_comparison" | "how_to_buy">("auto");
  const [aiProducts, setAiProducts] = useState<string[]>([]);
  const [aiSearch, setAiSearch] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const writeAi = useServerFn(generateAiPost);
  const runAutomation = useServerFn(runProductDraftAutomation);
  const checkAutomation = useServerFn(getAutomationConnection);
  const [automationBusy, setAutomationBusy] = useState(false);
  const [settingsBusy, setSettingsBusy] = useState(false);
  const { data: connection, isError: connectionError } = useQuery({
    queryKey: ["admin-automation-connection"], queryFn: () => checkAutomation(),
    refetchInterval: 60_000,
  });
  const { data: autopilot, isError: autopilotError } = useQuery({
    queryKey: ["admin-ai-autopilot"],
    queryFn: async () => {
      const { data, error } = await supabase.from("ai_post_autopilot").select("*").eq("id", 1).maybeSingle();
      if (error) throw error;
      return data;
    },
    refetchInterval: 30_000,
  });
  const setAutopilot = async (patch: { enabled?: boolean; paused_reason?: null }) => {
    setSettingsBusy(true);
    try {
      const { error } = await supabase.from("ai_post_autopilot").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", 1).select("id").single();
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["admin-ai-autopilot"] });
      toast.success(patch.enabled === false ? "Product draft automation turned off" : "Automation settings saved");
    } catch { toast.error("Automation settings could not be saved. Check database access."); }
    finally { setSettingsBusy(false); }
  };
  const runDrafts = async () => {
    setAutomationBusy(true);
    try {
      const result = await runAutomation({ data: {} });
      if (!result.ok) toast.error(result.message);
      else toast.success(result.message);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-posts"] }),
        qc.invalidateQueries({ queryKey: ["admin-ai-autopilot"] }),
      ]);
    } catch { toast.error("Draft automation could not run. No existing guide was changed."); }
    finally { setAutomationBusy(false); }
  };
  const runAi = async () => {
    setAiBusy(true);
    try {
      const r = await writeAi({ data: { kind: aiKind, productIds: aiProducts, categoryId: null } });
      if (!r.ok) { toast.error(r.error); return; }
      toast.success(`Draft ready for review: ${r.title}`);
      setAiOpen(false); setAiProducts([]);
      await qc.invalidateQueries({ queryKey: ["admin-posts"] });
    } catch { toast.error("The AI writer could not finish. Please check the post list before trying again."); }
    finally { setAiBusy(false); }
  };

  const { data: posts, isLoading } = useQuery({
    queryKey: ["admin-posts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("posts").select("*").order("updated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    refetchInterval: 30_000,
  });
  const { data: products } = useQuery({
    queryKey: ["admin-post-products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("id, title").order("title");
      if (error) throw error;
      return data;
    },
  });

  const refresh = async () => {
    await qc.invalidateQueries({ queryKey: ["admin-posts"] });
    await qc.invalidateQueries({ queryKey: ["posts"] });
    await qc.invalidateQueries({ queryKey: ["post"] });
  };

  const openNew = () => { setForm(empty); setOpen(true); };
  const openEdit = (p: any) => {
    setForm({
      id: p.id, title: p.title, slug: p.slug, slugTouched: true, question: p.question, direct_answer: p.direct_answer,
      body: p.body, faqs: cleanFaqs(p.faqs), meta_description: p.meta_description, cover_url: p.cover_url ?? "",
      topic: p.topic, author: p.author, related_product_ids: p.related_product_ids ?? [], status: p.status, published_at: p.published_at,
    });
    setOpen(true);
  };

  const save = async (status: "draft" | "published") => {
    const slug = slugify(form.slug || form.title);
    if (!form.title.trim()) { toast.error("Add a title"); return; }
    if (!slug) { toast.error("Add a web address"); return; }
    if (status === "published" && !form.direct_answer.trim()) { toast.error("Add a short direct answer before publishing"); return; }
    setSaving(true);
    const row = {
      title: form.title.trim(), slug, question: form.question.trim(), direct_answer: form.direct_answer.trim(),
      body: form.body, faqs: cleanFaqs(form.faqs), meta_description: form.meta_description.trim(),
      cover_url: form.cover_url || null, topic: form.topic.trim(), author: form.author.trim() || "SoftProPay Team",
      related_product_ids: form.related_product_ids, status,
      published_at: status === "published" ? (form.published_at ?? new Date().toISOString()) : form.published_at,
    };
    const { error } = form.id
      ? await supabase.from("posts").update(row).eq("id", form.id)
      : await supabase.from("posts").insert(row);
    setSaving(false);
    if (error) { toast.error(error.code === "23505" ? "That web address is already used by another post" : error.message); return; }
    toast.success(status === "published" ? "Post published" : "Draft saved");
    setOpen(false);
    await refresh();
  };

  const togglePublish = async (p: any, on: boolean) => {
    if (on && !p.direct_answer?.trim()) { toast.error("Add a short direct answer before publishing"); return; }
    const { error } = await supabase.from("posts").update({
      status: on ? "published" : "draft", published_at: on ? (p.published_at ?? new Date().toISOString()) : p.published_at,
    }).eq("id", p.id);
    if (error) { toast.error(error.message); return; }
    toast.success(on ? "Post published" : "Moved to drafts");
    await refresh();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this post?")) return;
    const { error } = await supabase.from("posts").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Post deleted");
    await refresh();
  };

  const upload = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) { toast.error("Max 5MB"); return; }
    setUploading(true);
    try {
      const path = `posts/${crypto.randomUUID()}.${file.name.split(".").pop() || "jpg"}`;
      const { error: upErr } = await supabase.storage.from("product-images").upload(path, file, { cacheControl: "31536000" });
      if (upErr) throw upErr;
      const { data, error } = await supabase.storage.from("product-images").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (error) throw error;
      setForm((f) => ({ ...f, cover_url: data.signedUrl }));
      toast.success("Image uploaded");
    } catch (e: any) { toast.error(e.message ?? "Upload failed"); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ""; }
  };

  const setFaq = (i: number, patch: Partial<PostFaq>) => setForm((f) => ({ ...f, faqs: f.faqs.map((q, j) => (j === i ? { ...q, ...patch } : q)) }));
  const moveFaq = (i: number, d: -1 | 1) => setForm((f) => {
    const faqs = [...f.faqs]; const j = i + d; if (j < 0 || j >= faqs.length) return f;
    [faqs[i], faqs[j]] = [faqs[j]!, faqs[i]!]; return { ...f, faqs };
  });
  const metaStatus = metaLengthStatus(form.meta_description);
  const filteredProducts = (products ?? []).filter((p) => p.title.toLowerCase().includes(productSearch.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Content</h1>
          <p className="text-sm text-muted-foreground">Publish digital-service guides with direct answers, sources and related products. Published posts appear in the public Content section; drafts stay private.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setAiOpen(true)}><Sparkles className="w-4 h-4 mr-1" /> Write with AI</Button>
          <Button onClick={openNew}><Plus className="w-4 h-4 mr-1" /> New post</Button>
        </div>
      </div>

      <Card className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="font-semibold flex items-center gap-2"><Sparkles className="w-4 h-4 text-violet-600" /> Automatic product guide drafts</div>
          <p className="mt-1 max-w-2xl text-xs text-muted-foreground">Creates a factual guide from your catalog after a product is saved, or one guide per 12-hour background check while the server is active. No AI credits needed. Each product version gets one draft; existing posts are never overwritten. Review and publish drafts below.</p>
          <p className="mt-1 text-xs text-muted-foreground">New catalog versions may create revision drafts. Review existing guides before publishing another version. Search visibility and AI citations are not guaranteed.</p>
          {(autopilotError || !autopilot) && <p className="mt-1 text-xs text-destructive">Automation settings are unavailable. Check database access and the automation settings row.</p>}
          {(connection || connectionError) && <p role="status" className={`mt-2 text-xs ${connection?.ready ? "text-muted-foreground" : "text-destructive"}`}>{connection?.message || "Could not check the background connection."}</p>}
          {autopilot?.paused_reason && <p className="mt-1 text-xs font-medium text-destructive">Last error: {autopilot.paused_reason}</p>}
          {autopilot?.last_run_at && <p className="mt-1 text-xs text-muted-foreground">Last run {new Date(autopilot.last_run_at).toLocaleString()} — {autopilot.last_result}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Button size="sm" variant="outline" disabled={automationBusy || !autopilot?.enabled} onClick={runDrafts}>{automationBusy ? "Preparing…" : "Prepare next draft"}</Button>
          <Switch disabled={settingsBusy || !autopilot} checked={!!autopilot?.enabled} onCheckedChange={(on) => setAutopilot({ enabled: on, paused_reason: null })} aria-label="Product draft automation enabled" />
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-muted-foreground border-b bg-muted/50">
              <tr><th className="py-3 px-4">Title</th><th className="py-3 px-4">Topic</th><th className="py-3 px-4">Published</th><th className="py-3 px-4">Updated</th><th className="py-3 px-4"></th></tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">Loading…</td></tr>}
              {posts?.map((p: any) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="py-3 px-4"><div className="font-medium">{p.title}{p.source === "ai" && <span className="ml-2 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-800">AI-written</span>}</div><div className="text-xs text-muted-foreground">/guides/{p.slug}</div></td>
                  <td className="py-3 px-4">{p.topic || "—"}</td>
                  <td className="py-3 px-4"><Switch checked={p.status === "published"} onCheckedChange={(on) => togglePublish(p, on)} aria-label={`Published: ${p.title}`} /></td>
                  <td className="py-3 px-4 text-muted-foreground">{new Date(p.updated_at).toLocaleDateString()}</td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    {p.status === "published" && <Button asChild size="sm" variant="ghost"><a href={`/guides/${p.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`View ${p.title}`}><ExternalLink className="w-4 h-4" /></a></Button>}
                    <Button size="sm" variant="ghost" onClick={() => openEdit(p)} aria-label={`Edit ${p.title}`}><Pencil className="w-4 h-4" /></Button>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(p.id)} aria-label={`Delete ${p.title}`}><Trash2 className="w-4 h-4" /></Button>
                  </td>
                </tr>
              ))}
              {posts && posts.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">No posts yet — create your first guide.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{form.id ? "Edit post" : "New post"}</DialogTitle></DialogHeader>
          <Tabs defaultValue="basics">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basics">Basics</TabsTrigger><TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="qa">Q&A</TabsTrigger><TabsTrigger value="seo">SEO & links</TabsTrigger>
            </TabsList>

            <TabsContent value="basics" className="space-y-4 pt-4">
              <div className="space-y-2"><Label htmlFor="post-title">Title</Label>
                <Input id="post-title" value={form.title} placeholder="How to buy ChatGPT Plus in Bangladesh" onChange={(e) => setForm((f) => ({ ...f, title: e.target.value, slug: f.slugTouched ? f.slug : slugify(e.target.value) }))} /></div>
              <div className="space-y-2"><Label htmlFor="post-slug">Web address</Label>
                <div className="flex items-center gap-1 text-sm"><span className="text-muted-foreground shrink-0">/guides/</span>
                  <Input id="post-slug" value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value, slugTouched: true }))} onBlur={() => setForm((f) => ({ ...f, slug: slugify(f.slug) }))} /></div></div>
              <div className="space-y-2"><Label htmlFor="post-question">Main question this post answers</Label>
                <Input id="post-question" value={form.question} placeholder="How can I pay for ChatGPT Plus from Bangladesh?" onChange={(e) => setForm({ ...form, question: e.target.value })} /></div>
              <div className="space-y-2"><Label htmlFor="post-answer">Direct answer (2–3 sentences)</Label>
                <Textarea id="post-answer" rows={4} value={form.direct_answer} onChange={(e) => setForm({ ...form, direct_answer: e.target.value })} />
                <p className="text-xs text-muted-foreground">Shown first on the page. Answer the question plainly with real facts — this is the part AI tools quote. {form.direct_answer.length} characters.</p></div>
            </TabsContent>

            <TabsContent value="content" className="space-y-2 pt-4">
              <Label>Full article</Label>
              <DescriptionEditor value={form.body} onChange={(v) => setForm({ ...form, body: v })} />
              <p className="text-xs text-muted-foreground">Use headings for each step or sub-question, and lists for steps and prices.</p>
            </TabsContent>

            <TabsContent value="qa" className="space-y-3 pt-4">
              <p className="text-xs text-muted-foreground">Add the follow-up questions customers ask. Empty pairs are skipped.</p>
              {form.faqs.map((q, i) => (
                <div key={i} className="rounded-lg border p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <Input aria-label={`Question ${i + 1}`} placeholder="Question" value={q.question} onChange={(e) => setFaq(i, { question: e.target.value })} />
                    <Button type="button" size="icon" variant="ghost" onClick={() => moveFaq(i, -1)} aria-label="Move up"><ArrowUp className="w-4 h-4" /></Button>
                    <Button type="button" size="icon" variant="ghost" onClick={() => moveFaq(i, 1)} aria-label="Move down"><ArrowDown className="w-4 h-4" /></Button>
                    <Button type="button" size="icon" variant="ghost" className="text-destructive" onClick={() => setForm((f) => ({ ...f, faqs: f.faqs.filter((_, j) => j !== i) }))} aria-label="Remove question"><Trash2 className="w-4 h-4" /></Button>
                  </div>
                  <Textarea aria-label={`Answer ${i + 1}`} placeholder="Answer" rows={3} value={q.answer} onChange={(e) => setFaq(i, { answer: e.target.value })} />
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => setForm((f) => ({ ...f, faqs: [...f.faqs, { question: "", answer: "" }] }))}><Plus className="w-4 h-4 mr-1" /> Add question</Button>
            </TabsContent>

            <TabsContent value="seo" className="space-y-4 pt-4">
              <div className="space-y-2"><Label htmlFor="post-meta">Search summary</Label>
                <Textarea id="post-meta" rows={3} value={form.meta_description} onChange={(e) => setForm({ ...form, meta_description: e.target.value })} />
                <p className={`text-xs ${metaStatus === "good" ? "text-emerald-600" : "text-amber-600"}`}>{form.meta_description.trim().length} characters — aim for {META_MIN}–{META_MAX}.</p></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="post-topic">Topic</Label><Input id="post-topic" value={form.topic} placeholder="AI tools" onChange={(e) => setForm({ ...form, topic: e.target.value })} /></div>
                <div className="space-y-2"><Label htmlFor="post-author">Author</Label><Input id="post-author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>Cover image (optional, 1200×630 works best)</Label>
                <div className="flex items-center gap-3">
                  {form.cover_url && <img src={form.cover_url} alt="" className="h-16 w-28 rounded object-cover bg-muted" />}
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
                  <Button type="button" variant="outline" disabled={uploading} onClick={() => fileRef.current?.click()}>{uploading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Upload className="w-4 h-4 mr-1" />} Upload</Button>
                  {form.cover_url && <Button type="button" variant="ghost" onClick={() => setForm({ ...form, cover_url: "" })}>Remove</Button>}
                </div></div>
              <div className="space-y-2"><Label htmlFor="post-products">Related products</Label>
                <Input id="post-products" placeholder="Search products…" value={productSearch} onChange={(e) => setProductSearch(e.target.value)} />
                <div className="max-h-48 overflow-y-auto rounded-md border p-2 space-y-1">
                  {filteredProducts.map((p) => (
                    <label key={p.id} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                      <input type="checkbox" checked={form.related_product_ids.includes(p.id)} onChange={(e) => setForm((f) => ({ ...f, related_product_ids: e.target.checked ? [...f.related_product_ids, p.id] : f.related_product_ids.filter((x) => x !== p.id) }))} />
                      {p.title}
                    </label>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">{form.related_product_ids.length} selected</p></div>
            </TabsContent>
          </Tabs>
          <DialogFooter className="gap-2">
            <Button variant="outline" disabled={saving} onClick={() => save("draft")}>Save as draft</Button>
            <Button disabled={saving} onClick={() => save("published")}>{saving && <Loader2 className="w-4 h-4 mr-1 animate-spin" />} Publish</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={aiOpen} onOpenChange={(o) => !aiBusy && setAiOpen(o)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Write a post with AI</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">The AI reads your live products and prices and saves a draft with a direct answer and Q&A for your review. Nothing is published automatically. Posts with prices not in your catalog are blocked. This optional writer requires Replit AI to be connected.</p>
          <div className="space-y-2">
            <Label htmlFor="ai-kind">Post type</Label>
            <select id="ai-kind" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={aiKind} onChange={(e) => setAiKind(e.target.value as typeof aiKind)}>
              <option value="auto">Let AI choose</option>
              <option value="product_guide">Product guide</option>
              <option value="price_comparison">Price comparison</option>
              <option value="how_to_buy">How to buy and pay</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ai-search">Products (optional — leave empty to cover products without a guide)</Label>
            <Input id="ai-search" value={aiSearch} onChange={(e) => setAiSearch(e.target.value)} placeholder="Search products" />
            <div className="max-h-48 overflow-y-auto rounded-md border p-2 space-y-1">
              {(products ?? []).filter((p) => p.title.toLowerCase().includes(aiSearch.toLowerCase())).map((p) => (
                <label key={p.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={aiProducts.includes(p.id)} onChange={(e) => setAiProducts((ids) => e.target.checked ? [...ids, p.id].slice(0, 8) : ids.filter((x) => x !== p.id))} />
                  {p.title}
                </label>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" disabled={aiBusy} onClick={() => setAiOpen(false)}>Cancel</Button>
            <Button disabled={aiBusy} onClick={runAi}>{aiBusy ? <><Loader2 className="w-4 h-4 mr-1 animate-spin" /> Writing… (about a minute)</> : <><Sparkles className="w-4 h-4 mr-1" /> Write draft</>}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
