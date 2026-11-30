import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { isAvailable } from "@/lib/inlinePrice";

export function StockToggle({ availability, label, onSave }: { availability: string; label: string; onSave: (checked: boolean) => Promise<void> }) {
  const [checked, setChecked] = useState(isAvailable(availability));
  const [saving, setSaving] = useState(false);
  useEffect(() => setChecked(isAvailable(availability)), [availability]);

  const change = async (next: boolean) => {
    setChecked(next);
    setSaving(true);
    try { await onSave(next); toast.success(next ? "Back in stock" : "Marked as stock out"); }
    catch (e: any) { setChecked(!next); toast.error(e?.message ?? "Could not update stock"); }
    finally { setSaving(false); }
  };

  return (
    <div className="flex items-center gap-2">
      <Switch checked={checked} disabled={saving} onCheckedChange={change} aria-label={`In stock: ${label}`} />
      {saving && <Loader2 className="w-3 h-3 animate-spin" />}
    </div>
  );
}
