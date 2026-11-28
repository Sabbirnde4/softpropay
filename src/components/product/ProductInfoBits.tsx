import type { ComponentType } from "react";

export function InfoCell({ icon: Icon, label, value }: { icon: ComponentType<{ className?: string }>; label: string; value?: string | null }) {
  if (!value || !value.trim()) return null;
  return (
    <div className="min-w-0 py-2">
      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <div className="mt-2 break-words text-sm font-medium leading-relaxed">{value}</div>
    </div>
  );
}

export function InfoBox({ title, items, tone = "default" }: { title: string; items: string[]; tone?: "default" | "warning" }) {
  return (
    <section className="min-w-0">
      <h2 className="mb-3 text-base font-semibold">{title}</h2>
      <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
        {items.map((i) => (
          <li key={i} className="flex items-start gap-2">
            <span className={`mt-2 h-1 w-1 shrink-0 rounded-full ${tone === "warning" ? "bg-muted-foreground" : "bg-primary"}`} />
            {i}
          </li>
        ))}
      </ul>
    </section>
  );
}
