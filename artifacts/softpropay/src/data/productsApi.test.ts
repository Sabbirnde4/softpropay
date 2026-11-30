import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Mock the supabase client module before importing the SUT.
vi.mock("@/integrations/supabase/client", () => {
  return { supabase: { from: vi.fn() } };
});

import { supabase } from "@/integrations/supabase/client";
import { fetchCategories, fetchProducts, fetchProductBySlug } from "./productsApi";

/**
 * Build a chainable Supabase-style query mock whose terminal `await` resolves
 * to `{ data, error }` — matching the shape our code destructures.
 * `steps` is an array of results returned per call in order (so we can simulate
 * transient failures followed by a success).
 */
function makeChain(steps: Array<{ data?: unknown; error?: unknown }>) {
  let i = 0;
  const chain: any = {
    select: vi.fn(() => chain),
    eq: vi.fn(() => chain),
    order: vi.fn(() => chain),
    maybeSingle: vi.fn(() => {
      const step = steps[Math.min(i, steps.length - 1)];
      i += 1;
      return Promise.resolve(step);
    }),
    // Awaiting the chain itself (used by fetchProducts / fetchCategories)
    then: (resolve: (v: any) => void, reject: (e: any) => void) => {
      const step = steps[Math.min(i, steps.length - 1)];
      i += 1;
      return Promise.resolve(step).then(resolve, reject);
    },
  };
  return chain;
}

const mockedFrom = supabase.from as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.useFakeTimers();
  mockedFrom.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
});

// Utility to run a promise while flushing pending timers so setTimeout-based
// backoff resolves without wall-clock waits.
async function runWithTimers<T>(p: Promise<T>): Promise<T> {
  const done = p.then(
    (v) => ({ ok: true as const, v }),
    (e) => ({ ok: false as const, e }),
  );
  // Repeatedly advance timers until the promise settles.
  for (let i = 0; i < 10; i++) {
    await vi.advanceTimersByTimeAsync(2000);
  }
  const res = await done;
  if (res.ok) return res.v;
  throw res.e;
}

describe("productsApi retry logic", () => {
  it("retries on 5xx and eventually succeeds", async () => {
    const transient = { data: null, error: { status: 503, message: "service unavailable" } };
    const success = { data: [], error: null };
    // fetchCategories issues a single chain per attempt.
    mockedFrom
      .mockReturnValueOnce(makeChain([transient]))
      .mockReturnValueOnce(makeChain([transient]))
      .mockReturnValueOnce(makeChain([success]));

    const result = await runWithTimers(fetchCategories());
    expect(result).toEqual([]);
    expect(mockedFrom).toHaveBeenCalledTimes(3);
  });

  it("retries on network-style 'Failed to fetch' errors", async () => {
    const netErr = { data: null, error: { message: "Failed to fetch" } };
    const success = { data: [], error: null };
    mockedFrom
      .mockReturnValueOnce(makeChain([netErr]))
      .mockReturnValueOnce(makeChain([success]));

    const result = await runWithTimers(fetchCategories());
    expect(result).toEqual([]);
    expect(mockedFrom).toHaveBeenCalledTimes(2);
  });

  it("retries on Postgres 08xxx connection SQLSTATE", async () => {
    const connErr = { data: null, error: { code: "08006", message: "connection failure" } };
    const success = { data: [], error: null };
    mockedFrom
      .mockReturnValueOnce(makeChain([connErr]))
      .mockReturnValueOnce(makeChain([success]));

    const result = await runWithTimers(fetchCategories());
    expect(result).toEqual([]);
    expect(mockedFrom).toHaveBeenCalledTimes(2);
  });

  it("fails fast on 4xx client errors (no retry)", async () => {
    const clientErr = { data: null, error: { status: 400, message: "bad request" } };
    mockedFrom.mockReturnValue(makeChain([clientErr]));

    await expect(runWithTimers(fetchCategories())).rejects.toMatchObject({ status: 400 });
    expect(mockedFrom).toHaveBeenCalledTimes(1);
  });

  it("gives up after MAX_ATTEMPTS (3) on persistent 5xx", async () => {
    const transient = { data: null, error: { status: 500, message: "boom" } };
    mockedFrom.mockReturnValue(makeChain([transient]));

    await expect(runWithTimers(fetchCategories())).rejects.toMatchObject({ status: 500 });
    expect(mockedFrom).toHaveBeenCalledTimes(3);
  });

  it("fetchProducts retries both parallel queries as one unit", async () => {
    // fetchProducts issues two `from()` calls per attempt (products + categories).
    const transient = { data: null, error: { status: 502, message: "bad gateway" } };
    const prodOk = { data: [], error: null };
    const catOk = { data: [], error: null };

    mockedFrom
      // Attempt 1: products transient
      .mockReturnValueOnce(makeChain([transient]))
      .mockReturnValueOnce(makeChain([catOk]))
      // Attempt 2: success
      .mockReturnValueOnce(makeChain([prodOk]))
      .mockReturnValueOnce(makeChain([catOk]));

    const result = await runWithTimers(fetchProducts());
    expect(result).toEqual([]);
    expect(mockedFrom).toHaveBeenCalledTimes(4);
  });

  it("fetchProductBySlug fails fast on 404-like 4xx", async () => {
    const notFound = { data: null, error: { status: 406, message: "not acceptable" } };
    mockedFrom.mockReturnValue(makeChain([notFound]));

    await expect(runWithTimers(fetchProductBySlug("x"))).rejects.toMatchObject({ status: 406 });
    expect(mockedFrom).toHaveBeenCalledTimes(1);
  });

  it("retries on 429 rate-limit responses", async () => {
    const rate = { data: null, error: { status: 429, message: "too many requests" } };
    const success = { data: [], error: null };
    mockedFrom
      .mockReturnValueOnce(makeChain([rate]))
      .mockReturnValueOnce(makeChain([success]));

    const result = await runWithTimers(fetchCategories());
    expect(result).toEqual([]);
    expect(mockedFrom).toHaveBeenCalledTimes(2);
  });
});
