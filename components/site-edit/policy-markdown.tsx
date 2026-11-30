import { Fragment, type ReactNode } from "react";
import Link from "next/link";

/**
 * Policy text written in the editor (components/site-edit/editable-document.tsx), shown with the
 * same styling as the coded legal pages. A small, safe subset of Markdown, rendered to React
 * elements (never raw HTML):
 *
 *   ## Section heading        paragraphs separated by a blank line
 *   - list item               **bold**   [link text](https://… | /contact | mailto:… | tel:…)
 */

const LINK = "text-purple-700 font-semibold hover:underline";

function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*)|(\[[^\]]+\]\(((?:https?:\/\/|mailto:|tel:|\/)[^)\s]*)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(<Fragment key={`${key}t${i}`}>{text.slice(last, m.index)}</Fragment>);
    if (m[1]) {
      out.push(<strong key={`${key}b${i}`} className="text-ink">{m[1].slice(2, -2)}</strong>);
    } else {
      const label = /\[([^\]]+)\]/.exec(m[2])![1];
      const href = m[3];
      out.push(
        href.startsWith("/")
          ? <Link key={`${key}l${i}`} href={href} className={LINK}>{label}</Link>
          : <a key={`${key}l${i}`} href={href} className={LINK} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{label}</a>,
      );
    }
    last = m.index + m[0].length;
    i++;
  }
  if (last < text.length) out.push(<Fragment key={`${key}end`}>{text.slice(last)}</Fragment>);
  return out;
}

const slug = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 60);

export function PolicyMarkdown({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const sections: { heading: string | null; blocks: ReactNode[] }[] = [{ heading: null, blocks: [] }];
  let k = 0;
  for (let i = 0; i < lines.length; ) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const h = /^#{1,3}\s+(.*)$/.exec(line);
    if (h) { sections.push({ heading: h[1].trim(), blocks: [] }); i++; continue; }
    const cur = sections[sections.length - 1];
    if (/^\s*[-*]\s+/.test(line)) {
      const items: ReactNode[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(<li key={items.length}>{inline(lines[i].replace(/^\s*[-*]\s+/, ""), `li${k}-${items.length}`)}</li>);
        i++;
      }
      cur.blocks.push(<ul key={k++} className="list-disc ps-5 space-y-2 marker:text-purple">{items}</ul>);
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^#{1,3}\s+/.test(lines[i]) && !/^\s*[-*]\s+/.test(lines[i])) {
      para.push(lines[i].trim());
      i++;
    }
    cur.blocks.push(<p key={k++}>{inline(para.join(" "), `p${k}`)}</p>);
  }
  return (
    <>
      {sections.map((s, i) =>
        s.heading === null && !s.blocks.length ? null : (
          <section key={i} id={s.heading ? slug(s.heading) : undefined} className="scroll-mt-24 mt-10 first:mt-0">
            {s.heading && <h2 className="text-xl font-black text-ink">{s.heading}</h2>}
            <div className="mt-3 space-y-3 text-muted leading-relaxed">{s.blocks}</div>
          </section>
        ),
      )}
    </>
  );
}

/** The coded page as it stands, turned into the same Markdown, so editing starts from what readers see. */
export function domToMarkdown(root: HTMLElement): string {
  const inlineOf = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return (node.textContent ?? "").replace(/\s+/g, " ");
    if (!(node instanceof HTMLElement)) return "";
    const inner = Array.from(node.childNodes).map(inlineOf).join("");
    if (node.tagName === "STRONG" || node.tagName === "B") return `**${inner.trim()}**`;
    if (node.tagName === "A") {
      const href = node.getAttribute("href") ?? "";
      return href ? `[${inner.trim()}](${href})` : inner;
    }
    if (node.tagName === "BR") return " ";
    return inner;
  };
  const out: string[] = [];
  const walk = (el: Element) => {
    for (const child of Array.from(el.children)) {
      const tag = child.tagName;
      if (/^H[1-4]$/.test(tag)) out.push(`## ${inlineOf(child).trim()}`, "");
      else if (tag === "P") out.push(inlineOf(child).trim(), "");
      else if (tag === "UL" || tag === "OL") {
        for (const li of Array.from(child.children)) out.push(`- ${inlineOf(li).trim()}`);
        out.push("");
      } else walk(child);
    }
  };
  walk(root);
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
