import React from "react";
import type { LocalizedText } from "../../lib/posts";

/**
 * ArticleRich: the mini-markup that insight posts are written in, turned into
 * safe React nodes and set for long reading.
 *
 * The markup (it is authored in the Admin panel and never contains HTML):
 * - a newline starts a new paragraph
 * - "### " starts a sub-heading
 * - "- " or "• " starts a bullet; consecutive bullets form one list
 * - `**bold**`, `[text](url)` and bare URLs work inside any of them
 *
 * Nothing here animates and nothing is hidden: the body text of an article is
 * always in the first render, at full strength.
 *
 * Exports
 * - default ArticleProse   a section body: paragraphs, sub-headings, lists
 * - renderRich(text)       inline markup only (links, bare URLs, bold), for
 *                          captions, table cells and source lines
 * - localized(value, isAr) a LocalizedText read in one locale
 * - isInternalHref(href)   true for same-site links, which stay in the tab
 *
 * ArticleProse props
 * - text        the section body in one locale
 * - dropCap     set the first letter of the first paragraph large (use it for
 *               the opening section of an English article only)
 * - references  set the body as a numbered source list in a smaller size
 */

/** Same-site links (relative, or absolute on raanzlr.com) stay in the tab; everything else opens a new one. */
export const isInternalHref = (href: string) =>
  href.startsWith("/") || /^https:\/\/raanzlr\.com(\/|$)/.test(href);

/** A LocalizedText (one string, or one per locale) read in the current locale. */
export const localized = (value: LocalizedText | undefined, isAr: boolean): string => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return (isAr ? value.ar : value.en) || value.en || value.ar || "";
};

const linkClass =
  "rounded-sm font-medium text-signal-text underline decoration-signal/45 underline-offset-[3px] [overflow-wrap:anywhere] hover:decoration-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal";

/** `**bold**` inside a plain-text run. */
function renderBold(text: string, keyPrefix: string): React.ReactNode[] {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 === 1 ? (
      <strong key={`${keyPrefix}b${i}`} className="font-semibold text-ink">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

/** Markdown [text](url) links, bare URLs and **bold** inside body text, as safe React nodes. */
export function renderRich(text: string): React.ReactNode[] {
  const linkRe = /\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)|(https?:\/\/[^\s]+)/g;
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  const anchor = (href: string, label: string) => (
    <a
      key={`l${k++}`}
      href={href}
      {...(isInternalHref(href) ? {} : { target: "_blank", rel: "noopener noreferrer" })}
      className={linkClass}
    >
      {label}
    </a>
  );
  while ((m = linkRe.exec(text)) !== null) {
    if (m.index > last) out.push(...renderBold(text.slice(last, m.index), `t${k++}`));
    if (m[1] && m[2]) {
      out.push(anchor(m[2], m[1]));
    } else if (m[3]) {
      let href = m[3];
      let trail = "";
      const tr = href.match(/[).,;،]+$/);
      if (tr) {
        trail = tr[0];
        href = href.slice(0, -trail.length);
      }
      out.push(anchor(href, href.replace(/^https?:\/\//, "").replace(/\/$/, "")));
      if (trail) out.push(trail);
    }
    last = linkRe.lastIndex;
  }
  if (last < text.length) out.push(...renderBold(text.slice(last), `t${k++}`));
  return out;
}

type BodyBlock = { kind: "p" | "h3"; text: string } | { kind: "ul"; items: string[] };

/** Line-based blocks: "### " is a sub-heading, runs of "- " lines are a list, anything else a paragraph. */
function toBlocks(text: string): BodyBlock[] {
  const blocks: BodyBlock[] = [];
  for (const line of text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)) {
    const item = line.match(/^[-•]\s+(.*)$/);
    if (item) {
      const prev = blocks[blocks.length - 1];
      if (prev?.kind === "ul") prev.items.push(item[1]);
      else blocks.push({ kind: "ul", items: [item[1]] });
    } else if (line.startsWith("### ")) {
      blocks.push({ kind: "h3", text: line.slice(4) });
    } else {
      blocks.push({ kind: "p", text: line });
    }
  }
  return blocks;
}

export interface ArticleProseProps {
  text: string;
  dropCap?: boolean;
  references?: boolean;
}

// Reading text: 17 to 18px with generous leading, more of both in Arabic,
// whose letterforms sit smaller and need taller lines. Never justified.
const reading =
  "text-[1.0625rem] leading-[1.75] text-ink-2 text-pretty sm:text-[1.125rem] rtl:text-[1.125rem] rtl:leading-[2] sm:rtl:text-[1.1875rem]";
const small = "text-[0.9375rem] leading-[1.7] text-ink-2 rtl:text-[1rem] rtl:leading-[1.95]";

// English only: `float-left` is physical on purpose, and the caller never
// asks for a drop cap in Arabic, where letters join and cannot be set apart.
const dropCapClass =
  "first-letter:float-left first-letter:me-3 first-letter:mt-[0.1em] first-letter:font-display first-letter:text-[3.6em] first-letter:font-bold first-letter:leading-[0.82] first-letter:text-signal-text";

export default function ArticleProse({ text, dropCap = false, references = false }: ArticleProseProps) {
  const blocks = toBlocks(text);
  const firstParagraph = blocks.findIndex((b) => b.kind === "p");
  const body = references ? small : reading;

  return (
    <>
      {blocks.map((block, i) => {
        const gap = i > 0 ? "mt-6" : "";

        if (block.kind === "h3") {
          return (
            <h3
              key={i}
              className={`t-title text-[1.25rem] sm:text-[1.4375rem] ${i > 0 ? "mt-11" : ""}`}
            >
              {renderRich(block.text)}
            </h3>
          );
        }

        if (block.kind === "ul") {
          if (references) {
            return (
              <ol key={i} className={`${gap} border-t border-rule`}>
                {block.items.map((item, j) => (
                  <li
                    key={j}
                    className={`grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline border-b border-rule py-3.5 ${small}`}
                  >
                    <span aria-hidden className="t-data text-ink-3">
                      {String(j + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0">{renderRich(item)}</span>
                  </li>
                ))}
              </ol>
            );
          }
          return (
            <ul key={i} className={`${gap} space-y-3.5`}>
              {block.items.map((item, j) => (
                <li key={j} className={`relative ps-7 ${body}`}>
                  <span
                    aria-hidden
                    className="absolute start-1 top-[0.74em] h-1.5 w-1.5 rounded-full bg-signal rtl:top-[0.86em]"
                  />
                  {renderRich(item)}
                </li>
              ))}
            </ul>
          );
        }

        const capped = dropCap && i === firstParagraph && /^[A-Za-z]/.test(block.text);
        return (
          <p key={i} className={`${body} ${gap} ${capped ? dropCapClass : ""}`}>
            {renderRich(block.text)}
          </p>
        );
      })}
    </>
  );
}
