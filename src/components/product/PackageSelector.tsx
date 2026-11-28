import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <div className="mt-7">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold">Choose your package</h2>
        {packages.length > 1 && (
          <div className="text-[10px] font-medium text-muted-foreground">{packages.length} options</div>
        )}
      </div>
      <div className="space-y-2.5">
        {packages.map((p) => {
          const isBest = p.id === bestValueId;
          const isSelected = (selectedId ?? packages[0]?.id) === p.id;
          const { original, savingsPct } = computePackagePricing(p);
          return (
            <Button
              variant="outline"
              key={p.id}
              type="button"
              onClick={() => onSelect(p.id)}
              aria-pressed={isSelected}
              className={`relative flex h-auto min-h-24 w-full items-center justify-start gap-3 whitespace-normal rounded-lg border p-4 text-left shadow-none transition ${
                isSelected
                  ? "border-primary bg-accent text-foreground ring-1 ring-primary"
                  : "border-border bg-card hover:border-primary/40"
              }`}
            >
              <span
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition ${
                  isSelected ? "border-primary bg-primary" : "border-muted-foreground/40"
                }`}
              >
                {isSelected && <Check className="h-3 w-3 text-primary-foreground" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="break-words text-sm font-semibold">{p.name}</span>
                  {p.accountType && (
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${p.accountType === "personal" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>
                      {p.accountType === "personal" ? "Personal account" : "Shared account"}
                    </span>
                  )}
                  {isBest && (
                    <span className="text-[10px] font-semibold text-primary">
                      Best value
                    </span>
                  )}
                </div>
                {p.duration.trim() && <div className="mt-1 text-xs font-normal text-muted-foreground">{p.duration}</div>}
              </div>
              <div className="shrink-0 text-right">
                <div className="text-base font-bold tabular-nums text-foreground">{formatCurrency(p.price)}</div>
                {original && (
                  <div className="text-[10px] leading-tight">
                    <span className="text-muted-foreground line-through">{formatCurrency(original)}</span>
                  </div>
                )}
              </div>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
