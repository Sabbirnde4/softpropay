import { supabase } from "@/integrations/supabase/client";

export type PostFaq = { question: string; answer: string };
export type Post = {
  id: string; slug: string; title: string; question: string; direct_answer: string; body: string;
  faqs: PostFaq[]; meta_description: string; cover_url: string | null; topic: string; author: string;
  related_product_ids: string[]; status: "draft" | "published"; published_at: string | null;
  created_at: string; updated_at: string;
};

export const META_MIN = 120;
export const META_MAX = 160;

export function slugify(input: string): string {
  return input.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

export function metaLengthStatus(text: string): "short" | "good" | "long" {
  const n = text.trim().length;
  return n < META_MIN ? "short" : n > META_MAX ? "long" : "good";
}

/** Keeps only complete Q&A pairs so FAQ markup never contains empty entries. */
export function cleanFaqs(raw: unknown): PostFaq[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((f: any) => ({ question: String(f?.question ?? "").trim(), answer: String(f?.answer ?? "").trim() }))
    .filter((f) => f.question && f.answer);
}

export function isPublic(post: Pick<Post, "status">): boolean {
  return post.status === "published";
}

const PUBLIC_COLUMNS = "id,slug,title,question,direct_answer,body,faqs,meta_description,cover_url,topic,author,related_product_ids,status,published_at,created_at,updated_at";
const LIST_COLUMNS = "id,slug,title,question,direct_answer,meta_description,cover_url,topic,author,status,published_at,updated_at";

function toPost(row: any): Post {
  return { ...row, faqs: cleanFaqs(row.faqs), related_product_ids: row.related_product_ids ?? [] };
}

export async function fetchPublishedPosts(): Promise<Post[]> {
  const { data, error } = await supabase.from("posts").select(LIST_COLUMNS)
    .eq("status", "published").order("published_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r: any) => toPost({ ...r, body: "", faqs: [], related_product_ids: [] }));
}

export async function fetchPublishedPost(slug: string): Promise<Post | null> {
  const { data, error } = await supabase.from("posts").select(PUBLIC_COLUMNS)
    .eq("slug", slug).eq("status", "published").maybeSingle();
  if (error) throw error;
  return data ? toPost(data) : null;
}
