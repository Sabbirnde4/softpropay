import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { Product } from "@/types";
import { runCatalogAutomation } from "./catalogAutomation.server";

vi.mock("@/data/productsApi", () => ({ mapProduct: (row: unknown) => row }));

const product: Product = {
  id: "00000000-0000-4000-8000-000000000001", slug: "sample", title: "Sample product", brand: "",
  category: "", categorySlug: "", shortDescription: "", description: "", logo: "",
  startingPrice: 100, currency: "BDT", availability: "in_stock",
  packages: [{ id: "pkg", name: "Monthly", duration: "1 month", price: 100 }],
  supportedDevices: [], region: "", licenseType: "", deliveryMethod: [], deliveryTime: "",
  features: [], requirements: [], activationSteps: [], refundPolicy: "", replacementPolicy: "",
  rating: 0, reviewCount: 0,
};

function database(options: { disabled?: boolean; locked?: boolean; recent?: boolean; failInsert?: boolean } = {}) {
  const posts: Record<string, unknown>[] = [];
  const updates: Record<string, unknown>[] = [];
  const state = { enabled: !options.disabled, last_run_at: options.recent ? new Date().toISOString() : null };
  const sb = {
    from(table: string) {
      let operation = "read"; let value: Record<string, unknown> = {};
      const query = {
        select() { return query; }, eq() { return query; }, or() { return query; },
        order() { return query; }, maybeSingle() { return query; },
        update(data: Record<string, unknown>) { operation = "update"; value = data; return query; },
        insert(data: Record<string, unknown>) { operation = "insert"; value = data; return query; },
        then(resolve: (result: unknown) => unknown) {
          let data: unknown = null; let error: unknown = null;
          if (table === "ai_post_autopilot") {
            if (operation === "read") data = state;
            else {
              updates.push(value);
              if (value.locked_until) data = options.locked ? [] : [{ id: 1 }];
            }
          } else if (table === "posts") {
            if (operation === "insert") {
              if (options.failInsert) error = { code: "bad", message: "failed" };
              else posts.push(value);
            } else data = posts.map((p) => ({ slug: p.slug, body: p.body }));
          } else if (table === "products") data = [product];
          else if (table === "categories") data = [];
          return Promise.resolve(resolve({ data, error }));
        },
      };
      return query;
    },
  } as unknown as SupabaseClient<Database>;
  return { sb, posts, updates };
}

describe("catalog automation safeguards", () => {
  it("does not run while disabled or before its next background interval", async () => {
    for (const options of [{ disabled: true }, { recent: true }]) {
      const db = database(options);
      expect((await runCatalogAutomation(db.sb)).ok).toBe(true);
      expect(db.updates).toHaveLength(0);
      expect(db.posts).toHaveLength(0);
    }
  });

  it("will not compete with another active run", async () => {
    const db = database({ locked: true });
    expect((await runCatalogAutomation(db.sb, { force: true })).message).toContain("already processing");
    expect(db.posts).toHaveLength(0);
  });

  it("creates one draft and no duplicate for the same catalog version", async () => {
    const db = database();
    expect(await runCatalogAutomation(db.sb, { force: true })).toMatchObject({ ok: true, created: true });
    expect(await runCatalogAutomation(db.sb, { force: true })).toMatchObject({ ok: true });
    expect(db.posts).toHaveLength(1);
    expect(db.posts[0]).toMatchObject({ status: "draft", published_at: null });
    expect(db.updates.at(-1)).toMatchObject({ locked_until: null, paused_reason: null });
  });

  it("does not overwrite published or edited posts", async () => {
    const db = database();
    await runCatalogAutomation(db.sb, { force: true });
    db.posts[0].status = "published";
    db.posts[0].slug = "editor-chosen-url";
    db.posts[0].body = `Editor-approved content\n${String(db.posts[0].body).match(/<!-- catalog-version:.*? -->/)?.[0]}`;
    await runCatalogAutomation(db.sb, { force: true });
    expect(db.posts).toHaveLength(1);
    expect(db.posts[0].body).toContain("Editor-approved content");
  });

  it("records a save failure and releases the lease without changing posts", async () => {
    const db = database({ failInsert: true });
    const result = await runCatalogAutomation(db.sb, { force: true });
    expect(result.ok).toBe(false);
    expect(db.posts).toHaveLength(0);
    expect(db.updates.at(-1)).toMatchObject({ locked_until: null, paused_reason: result.message });
  });
});
