import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { REQUESTED_AI_COMBOS, REQUESTED_STEALTHWRITER } from "@/data/requestedAiCombos";
import { saveRequestedAiCombos } from "@/lib/requestedAiCombos.functions";
import type { ComboImportResult } from "@/lib/requestedAiCombos.server";

export function RequestedAiCombos() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ComboImportResult | null>(null);
  const save = useServerFn(saveRequestedAiCombos);
  const qc = useQueryClient();
  const apply = async () => {
    setBusy(true);
    setResult(null);
    try {
      const value = await save();
      setResult(value);
      if (value.ok) toast.success("Monthly combos imported");
      else toast.error("Import needs attention — see the result");
    } catch {
      setResult({ ok: false, completed: [], message: "The import could not be confirmed. Refresh Products to check what saved before retrying." });
    } finally {
      await Promise.all([["admin-products"], ["products"], ["product"], ["categories"]].map((queryKey) => qc.invalidateQueries({ queryKey })));
      setBusy(false);
    }
  };
  return <>
    <Button variant="outline" onClick={() => { setOpen(true); setResult(null); }}>Import AI combos</Button>
    <Dialog open={open} onOpenChange={(value) => { if (!busy) setOpen(value); }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Import the requested monthly products</DialogTitle></DialogHeader>
        <p className="text-sm text-muted-foreground">Creates four SoftProPay combo listings and updates the existing StealthWriter listing. All prices below cover one month. Yearly prices and unnamed bonus tools are not invented.</p>
        <div className="space-y-3">
          {REQUESTED_AI_COMBOS.map((combo) => <section key={combo.id} className="rounded-lg border p-3">
            <h3 className="font-semibold">{combo.title} — ৳{combo.price}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{combo.tools.join(" · ")}</p>
            {combo.notes.map((note) => <p key={note} className="mt-1 text-xs text-muted-foreground">{note}</p>)}
          </section>)}
          <section className="rounded-lg border p-3">
            <h3 className="font-semibold">Update {REQUESTED_STEALTHWRITER.title} — ৳399</h3>
            <p className="mt-1 text-sm text-muted-foreground">One month · up to 15 humanizations per day. Keeps its existing URL and image; replaces the summary and description with the revised service details.</p>
          </section>
        </div>
        {result && <div role="status" className={`rounded-lg border p-3 text-sm ${result.ok ? "border-primary" : "border-destructive"}`}>
          <p>{result.message}</p>
          {result.completed.length > 0 && <ul className="mt-2 list-disc pl-5">{result.completed.map((item) => <li key={item}>{item}</li>)}</ul>}
        </div>}
        <DialogFooter>
          <Button variant="outline" disabled={busy} onClick={() => setOpen(false)}>Close</Button>
          <Button disabled={busy || result?.ok} onClick={apply}>{busy ? "Importing…" : "Import products"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </>;
}
