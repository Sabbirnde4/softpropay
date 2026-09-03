import type { ComponentType } from "react";

export function InfoCell({ icon: Icon, label, value }: { icon: ComponentType<{ className?: string }>; label: string; value?: string | null }) {
  if (!value || !value.trim()) return null;
  return (
    <div className="rounded-lg border p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <div className="mt-1 text-xs font-medium">{value}</div>
    </div>
  );
}

export function InfoBox({ title, items, tone = "default" }: { title: string; items: string[]; tone?: "default" | "warning" }) {
  return (
    <div className={`rounded-xl border p-4 ${tone === "warning" ? "border-warning/40 bg-warning/5" : "bg-accent/40"}`}>
      <div className="mb-2 text-sm font-semibold">{title}</div>
      <ul className="space-y-1 text-sm text-muted-foreground">
        {items.map((i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}
