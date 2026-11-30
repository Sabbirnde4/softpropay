import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { REQUESTED_AI_COMBOS, REQUESTED_STEALTHWRITER, comboDescription } from "@/data/requestedAiCombos";
import { importRequestedAiCombos } from "./requestedAiCombos.server";

type Row = Record<string, any>;
function fixture(options: { admin?: boolean; failPackage?: string; failActivation?: boolean; stealthConflict?: boolean } = {}) {
  const rows: Record<string, Row[]> = {
    categories: [{ id: "ai", slug: "ai-subscriptions", active: true }],
    products: [{ id: REQUESTED_STEALTHWRITER.id, slug: REQUESTED_STEALTHWRITER.slug, starting_price: 400, updated_at: "initial", logo_url: "/keep.png", active: true }],
    product_packages: [],
  };
  const writes: string[] = [];
  class Query {
    operation = "read";
    value: Row = {};
    filters: ((row: Row) => boolean)[] = [];
    one = false;
    constructor(readonly table: string) {}
    select() { return this; }
    eq(key: string, value: unknown) { this.filters.push((row) => row[key] === value); return this; }
    in(key: string, values: unknown[]) { this.filters.push((row) => values.includes(row[key])); return this; }
    single() { this.one = true; return this; }
    insert(value: Row) { this.operation = "insert"; this.value = value; return this; }
    update(value: Row) { this.operation = "update"; this.value = value; return this; }
    then(resolve: (value: any) => unknown, reject?: (reason: unknown) => unknown) {
      return Promise.resolve().then(() => {
        if (this.operation === "insert" && this.table === "product_packages" && this.value.id === options.failPackage) {
          return { data: null, error: { message: "Package write failed" } };
        }
        if (options.failActivation && this.operation === "update" && this.value.active === true) {
          return { data: null, error: { message: "Activation failed" } };
        }
        if (this.operation === "update" && this.value.starting_price === 399 && options.stealthConflict) {
          rows.products[0].updated_at = "another-admin";
        }
        let found = rows[this.table].filter((row) => this.filters.every((filter) => filter(row)));
        if (this.operation === "insert") {
          writes.push(this.table);
          if (rows[this.table].some((row) => row.id === this.value.id)) return { data: null, error: { message: "Duplicate" } };
          rows[this.table].push({ ...this.value });
          found = [rows[this.table].at(-1)!];
        }
        if (this.operation === "update") {
          writes.push(this.table);
          found.forEach((row) => Object.assign(row, this.value, { updated_at: "updated" }));
        }
        if (this.one && found.length !== 1) return { data: null, error: { message: "No row" } };
        return { data: this.one ? { ...found[0] } : found.map((r) => ({ ...r })), error: null };
      }).then(resolve, reject);
    }
  }
  const db = {
    auth: { getUser: async () => ({ data: { user: { id: "admin" } } }) },
    rpc: async () => ({ data: options.admin !== false, error: null }),
    from: (table: string) => new Query(table),
  } as unknown as SupabaseClient<Database>;
  return { db, rows, writes };
}

describe("requested AI catalog import", () => {
  it("keeps the requested prices, monthly terms and eight-word summaries", () => {
    expect(REQUESTED_AI_COMBOS.map((c) => c.price)).toEqual([249, 349, 449, 799]);
    for (const product of [...REQUESTED_AI_COMBOS, REQUESTED_STEALTHWRITER]) {
      expect(product.summary.trim().split(/\s+/)).toHaveLength(8);
    }
    expect(REQUESTED_AI_COMBOS[2].tools.join(" ")).toContain("1 File");
    expect(REQUESTED_AI_COMBOS[2].tools.join(" ")).not.toContain("Canva");
    expect(REQUESTED_AI_COMBOS[3].tools.join(" ")).toContain("2 Files");
    expect(REQUESTED_AI_COMBOS[3].tools.join(" ")).toContain("15 Humanizations Per Day");
    expect(comboDescription(REQUESTED_AI_COMBOS[0])).toContain("No annual price is listed");
    expect(comboDescription(REQUESTED_AI_COMBOS[0])).not.toContain("Tools Dada");
  });

  it("rejects non-admins before touching any catalog data", async () => {
    const f = fixture({ admin: false });
    expect((await importRequestedAiCombos(f.db)).ok).toBe(false);
    expect(f.writes).toEqual([]);
  });

  it("adds four real packages and updates StealthWriter without changing its URL or image", async () => {
    const f = fixture();
    const result = await importRequestedAiCombos(f.db);
    expect(result.ok).toBe(true);
    expect(result.completed).toHaveLength(5);
    expect(f.rows.products).toHaveLength(5);
    expect(f.rows.products.every((p) => p.active)).toBe(true);
    expect(f.rows.product_packages).toHaveLength(5);
    expect(f.rows.product_packages.map((p) => p.price)).toEqual([249, 349, 449, 799, 399]);
    expect(f.rows.product_packages.every((p) => p.duration === "1 Month")).toBe(true);
    expect(f.rows.products[0]).toMatchObject({ slug: "Stealth-Writer", starting_price: 399, logo_url: "/keep.png" });
  });

  it("does not duplicate products or reset subsequent admin edits on retry", async () => {
    const f = fixture();
    await importRequestedAiCombos(f.db);
    f.rows.products[1].title = "Admin edited name";
    f.rows.products[0].starting_price = 450;
    const count = f.writes.length;
    expect((await importRequestedAiCombos(f.db)).ok).toBe(true);
    expect(f.writes).toHaveLength(count);
    expect(f.rows.products).toHaveLength(5);
    expect(f.rows.products[1].title).toBe("Admin edited name");
    expect(f.rows.products[0].starting_price).toBe(450);
  });

  it("refuses conflicting slugs and changed StealthWriter prices before making changes", async () => {
    const collision = fixture();
    collision.rows.products.push({ id: "other", slug: REQUESTED_AI_COMBOS[0].slug });
    expect((await importRequestedAiCombos(collision.db)).ok).toBe(false);
    expect(collision.writes).toEqual([]);
    const changed = fixture();
    changed.rows.products[0].starting_price = 800;
    expect((await importRequestedAiCombos(changed.db)).ok).toBe(false);
    expect(changed.writes).toEqual([]);
  });

  it("keeps incomplete combos inactive and reports them instead of silently duplicating", async () => {
    const f = fixture({ failPackage: REQUESTED_AI_COMBOS[0].packageId });
    const first = await importRequestedAiCombos(f.db);
    expect(first.ok).toBe(false);
    expect(first.completed).toHaveLength(0);
    expect(f.rows.products[1].active).toBe(false);
    const next = await importRequestedAiCombos(f.db);
    expect(next.message).toContain("inactive");
    expect(f.rows.products).toHaveLength(2);
  });

  it("does not claim a combo is complete when activation fails", async () => {
    const f = fixture({ failActivation: true });
    expect((await importRequestedAiCombos(f.db)).ok).toBe(false);
    expect(f.rows.products[1].active).toBe(false);
  });

  it("reports a partial StealthWriter write and can finish it on retry", async () => {
    const options = { failPackage: REQUESTED_STEALTHWRITER.packageId as string | undefined };
    const f = fixture(options);
    const first = await importRequestedAiCombos(f.db);
    expect(first.ok).toBe(false);
    expect(first.completed).toHaveLength(4);
    expect(first.message).toContain("monthly package could not be saved");
    options.failPackage = undefined;
    expect((await importRequestedAiCombos(f.db)).ok).toBe(true);
    expect(f.rows.product_packages).toHaveLength(5);
    expect(f.rows.products).toHaveLength(5);
  });

  it("preserves a concurrent admin edit to StealthWriter", async () => {
    const f = fixture({ stealthConflict: true });
    const result = await importRequestedAiCombos(f.db);
    expect(result.ok).toBe(false);
    expect(result.message).toContain("StealthWriter changed");
    expect(f.rows.products[0].starting_price).toBe(400);
    expect(f.rows.product_packages.some((p) => p.id === REQUESTED_STEALTHWRITER.packageId)).toBe(false);
  });
});
