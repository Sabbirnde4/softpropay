import { Sparkles } from "lucide-react";
import type { ProductPackage } from "@/types";
import { formatCurrency } from "@/lib/formatCurrency";
import { computePackagePricing } from "@/lib/pricing";

type Props = {
  packages: ProductPackage[];
  selectedId: string | undefined;
  bestValueId: string | null;
  onSelect: (id: string) => void;
};

export function PackageSelector({ packages, selectedId, bestValueId, onSelect }: Props) {
  return (
    <div className="mt-6">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Choose your package</div>
        {packages.length > 1 && (
          <div className="text-[10px] font-medium text-muted-foreground">{packages.length} options</div>
        )}
      </div>
      <div className="space-y-2.5">
        {packages.map((p) => {
          const isBest = p.id === bestValueId;
          const isSelected = selectedId === p.id;
          const { original, savingsPct } = computePackagePricing(p);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelect(p.id)}
              aria-pressed={isSelected}
              className={`relative flex w-full items-center gap-3 rounded-xl border-2 p-3.5 text-left transition ${
                isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border bg-card hover:border-primary/40"
              }`}
            >
              <span
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition ${
                  isSelected ? "border-primary bg-primary" : "border-muted-foreground/40"
                }`}
              >
                {isSelected && <span className="h-2 w-2 rounded-full bg-primary-foreground" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-semibold">{p.name}</span>
                  {isBest && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-primary-foreground">
                      <Sparkles className="h-2.5 w-2.5" /> Best value
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">{p.duration}</div>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-sm font-bold text-primary">{formatCurrency(p.price)}</div>
                {original && (
                  <div className="text-[10px] leading-tight">
                    <span className="text-muted-foreground line-through">{formatCurrency(original)}</span>
                    {savingsPct > 0 && <span className="ml-1 font-bold text-success">-{savingsPct}%</span>}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
