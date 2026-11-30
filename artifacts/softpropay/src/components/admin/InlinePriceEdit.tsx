import { useEffect, useRef, useState } from "react";
import { Loader2, Pencil } from "lucide-react";
import { formatCurrency } from "@/lib/formatCurrency";
import { parsePriceInput } from "@/lib/inlinePrice";
import { toast } from "sonner";

export function InlinePriceEdit({ value, label, onSave }: { value: number; label: string; onSave: (v: number) => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const [saving, setSaving] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const cancelled = useRef(false);

  useEffect(() => { if (editing) ref.current?.select(); }, [editing]);

  const commit = async () => {
    setEditing(false);
    if (cancelled.current) { cancelled.current = false; return; }
    const n = parsePriceInput(draft);
    if (n === null) { toast.error("Enter a valid price"); setDraft(String(value)); return; }
    if (n === value) return;
    setSaving(true);
    try { await onSave(n); toast.success("Price updated"); }
    catch (e: any) { toast.error(e?.message ?? "Could not save price"); setDraft(String(value)); }
    finally { setSaving(false); }
  };

  if (editing) {
    return (
      <input
        ref={ref}
        type="number"
        inputMode="decimal"
        min={0}
        autoFocus
        aria-label={`Price for ${label}`}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") ref.current?.blur();
          if (e.key === "Escape") { cancelled.current = true; setDraft(String(value)); ref.current?.blur(); }
        }}
        className="w-28 rounded-md border border-input bg-background px-2 py-1 text-sm tabular-nums focus:outline-hidden focus:ring-2 focus:ring-ring"
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => { setDraft(String(value)); setEditing(true); }}
      disabled={saving}
      aria-label={`Edit price for ${label}`}
      className="group inline-flex items-center gap-1.5 rounded-md px-2 py-1 -mx-2 tabular-nums hover:bg-muted"
    >
      {formatCurrency(value)}
      {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Pencil className="w-3 h-3 text-muted-foreground" />}
    </button>
  );
}
