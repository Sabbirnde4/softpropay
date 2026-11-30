import { Fragment, type ReactNode } from "react";

/**
 * Minimal, safe Markdown-ish renderer for product descriptions.
 * Supports: ## / ### headings, **bold**, - bullet lists, 1. numbered lists,
 * blank-line paragraphs. No HTML is rendered, so stored content is XSS-safe.
 */

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>
      : (() => {
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        if (link && (/^https?:\/\//i.test(link[2]) || /^\/(?!\/)/.test(link[2]))) {
          return <a key={i} href={link[2]} className="text-primary underline underline-offset-2">{link[1]}</a>;
        }
        return <Fragment key={i}>{part}</Fragment>;
      })(),
  );
}

export function RichDescription({ text, className = "", topLevelHeadings = false }: { text: string; className?: string; topLevelHeadings?: boolean }) {
  if (!text?.trim()) return null;

  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let key = 0;
  let table: string[][] = [];
  const flushTable = () => {
    if (!table.length) return;
    const [headers, ...rows] = table.filter((row) => !row.every((value) => /^:?-{3,}:?$/.test(value)));
    if (headers) blocks.push(
      <div key={key++} className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead><tr>{headers.map((header, index) => <th key={index} scope="col" className="border-b p-3 font-semibold">{renderInline(header)}</th>)}</tr></thead>
          <tbody>{rows.map((row, index) => <tr key={index}>{headers.map((_, col) => <td key={col} className="border-b p-3">{renderInline(row[col] ?? "")}</td>)}</tr>)}</tbody>
        </table>
      </div>,
    );
    table = [];
  };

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
    if (/^<!-- catalog-version:catalog-[a-f0-9-]+ -->$/.test(line)) continue;
    if (line.startsWith("|") && line.endsWith("|")) {
      flushList();
      table.push(line.slice(1, -1).split(/(?<!\\)\|/).map((value) => value.trim().replace(/\\\|/g, "|")));
      continue;
    }
    flushTable();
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
          ? topLevelHeadings
            ? <h2 key={key++} className="pt-2 text-lg font-bold text-foreground">{renderInline(heading[2])}</h2>
            : <h3 key={key++} className="pt-1 text-sm font-bold text-foreground">{renderInline(heading[2])}</h3>
          : topLevelHeadings
            ? <h3 key={key++} className="text-base font-semibold text-foreground">{renderInline(heading[2])}</h3>
            : <h4 key={key++} className="text-sm font-semibold text-foreground">{renderInline(heading[2])}</h4>,
      );
    } else {
      blocks.push(<p key={key++}>{renderInline(line)}</p>);
    }
  }
  flushList();
  flushTable();

  return <div className={`space-y-2 ${className}`}>{blocks}</div>;
}
