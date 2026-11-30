import { Fragment, type ReactNode } from "react";

/**
 * Minimal, safe Markdown-ish renderer for product descriptions.
 * Supports: ## / ### headings, **bold**, - bullet lists, 1. numbered lists,
 * blank-line paragraphs. No HTML is rendered, so stored content is XSS-safe.
 */

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>
      : <Fragment key={i}>{part}</Fragment>,
  );
}

export function RichDescription({ text, className = "" }: { text: string; className?: string }) {
  if (!text?.trim()) return null;

  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let key = 0;

  const flushList = () => {
    if (!list) return;
    const items = list.items.map((item, i) => <li key={i}>{renderInline(item)}</li>);
    blocks.push(
      list.ordered
        ? <ol key={key++} className="list-decimal space-y-1 pl-5">{items}</ol>
        : <ul key={key++} className="list-disc space-y-1 pl-5">{items}</ul>,
    );
    list = null;
  };

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) { flushList(); continue; }

    const bullet = /^[-•]\s+/.test(line);
    const numbered = /^\d+[.)]\s+/.test(line);
    if (bullet || numbered) {
      const content = line.replace(/^([-•]|\d+[.)])\s+/, "");
      if (!list || list.ordered !== numbered) { flushList(); list = { ordered: numbered, items: [] }; }
      list.items.push(content);
      continue;
    }
    flushList();

    const heading = line.match(/^(#{2,3})\s+(.*)$/);
    if (heading) {
      blocks.push(
        heading[1].length === 2
          ? <h3 key={key++} className="pt-1 text-sm font-bold text-foreground">{renderInline(heading[2])}</h3>
          : <h4 key={key++} className="text-sm font-semibold text-foreground">{renderInline(heading[2])}</h4>,
      );
    } else {
      blocks.push(<p key={key++}>{renderInline(line)}</p>);
    }
  }
  flushList();

  return <div className={`space-y-2 ${className}`}>{blocks}</div>;
}
