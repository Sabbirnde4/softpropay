import { useRef, useState } from "react";
import { Bold, Heading3, List, ListOrdered, Eye, PencilLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RichDescription } from "@/components/shared/RichDescription";
import { cn } from "@/lib/utils";

/**
 * Markdown-ish description editor for admins: toolbar inserts syntax at the
 * cursor, and a Preview tab shows exactly what customers will see.
 */
export function DescriptionEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);

  const apply = (kind: "bold" | "heading" | "bullet" | "numbered") => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end);
    let next = value;
    let cursor = start;

    if (kind === "bold") {
      const text = selected || "bold text";
      next = value.slice(0, start) + `**${text}**` + value.slice(end);
      cursor = start + 2 + text.length;
    } else {
      const prefix = kind === "heading" ? "## " : kind === "bullet" ? "- " : "1. ";
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      next = value.slice(0, lineStart) + prefix + value.slice(lineStart);
      cursor = start + prefix.length + selected.length;
    }
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursor, cursor);
    });
  };

  const tools = [
    { icon: Bold, label: "Bold", fn: () => apply("bold") },
    { icon: Heading3, label: "Heading", fn: () => apply("heading") },
    { icon: List, label: "Bullet list", fn: () => apply("bullet") },
    { icon: ListOrdered, label: "Numbered list", fn: () => apply("numbered") },
  ];

  return (
    <div className="rounded-lg border">
      <div className="flex items-center gap-1 border-b bg-muted/40 p-1.5">
        {tools.map((t) => (
          <Button key={t.label} type="button" variant="ghost" size="sm" className="h-7 px-2" title={t.label} onClick={t.fn} disabled={preview}>
            <t.icon className="h-3.5 w-3.5" />
          </Button>
        ))}
        <div className="ml-auto flex rounded-md bg-background p-0.5">
          {(["write", "preview"] as const).map((mode) => {
            const active = (mode === "preview") === preview;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setPreview(mode === "preview")}
                className={cn(
                  "flex items-center gap-1 rounded px-2 py-1 text-xs font-medium capitalize",
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {mode === "preview" ? <Eye className="h-3 w-3" /> : <PencilLine className="h-3 w-3" />}
                {mode}
              </button>
            );
          })}
        </div>
      </div>
      {preview ? (
        <div className="min-h-[140px] p-3 text-sm leading-relaxed text-muted-foreground">
          {value.trim() ? <RichDescription text={value} /> : <span className="italic">Nothing to preview yet.</span>}
        </div>
      ) : (
        <Textarea
          ref={ref}
          rows={8}
          className="rounded-none border-0 focus-visible:ring-0"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={"Full description shown on the product page.\n\nFormatting:\n## Section heading\n**bold text**\n- bullet point\n1. numbered step"}
        />
      )}
    </div>
  );
}
