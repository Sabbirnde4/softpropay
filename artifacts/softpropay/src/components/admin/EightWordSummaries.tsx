import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { getSummaryChanges } from "@/data/eightWordSummaries";
import { saveEightWordSummaries } from "@/lib/productSummaries.functions";

type ProductSummary = { id: string; title: string; short_description: string | null };

export function EightWordSummaries({ products }: { products: ProductSummary[] }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [changes, setChanges] = useState<ReturnType<typeof getSummaryChanges>>([]);
  const saveSummaries = useServerFn(saveEightWordSummaries);
  const qc = useQueryClient();
  const pending = getSummaryChanges(products);
  const apply = async () => {
    setBusy(true);
    try {
      const result = await saveSummaries({ data: changes.map(({ id, before }) => ({ id, before })) });
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
      await Promise.all(["admin-products", "products", "product", "home-products", "subscription-pricing"].map(
        (key) => qc.invalidateQueries({ queryKey: [key] }),
      ));
      setOpen(false);
    } catch {
      toast.error("Could not confirm the summary updates. Refresh the product list before retrying.");
      await qc.invalidateQueries({ queryKey: ["admin-products"] });
    } finally { setBusy(false); }
  };
  return (
    <>
      <Button variant="outline" disabled={!pending.length} onClick={() => { setChanges(pending); setOpen(true); }}>
        Eight-word summaries{pending.length ? ` (${pending.length})` : ""}
      </Button>
      <Dialog open={open} onOpenChange={(value) => !busy && setOpen(value)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader><DialogTitle>Apply eight-word product summaries</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Updates only the short summaries for these {changes.length} products. Detailed descriptions, prices, packages and product names stay unchanged. Newer edits by another admin will be skipped.</p>
          <div className="max-h-[55vh] overflow-y-auto space-y-4">
            {changes.map((change) => <section key={change.id} className="rounded-lg border p-3">
              <h3 className="text-sm font-semibold">{change.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">Before: {change.before || "No summary"}</p>
              <p className="mt-2 text-sm">After: {change.after}</p>
              <p className="mt-1 text-xs text-muted-foreground">8 words</p>
            </section>)}
          </div>
          <DialogFooter>
            <Button variant="outline" disabled={busy} onClick={() => setOpen(false)}>Cancel</Button>
            <Button disabled={busy || !changes.length} onClick={apply}>{busy ? "Saving summaries…" : `Save ${changes.length} summaries`}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
