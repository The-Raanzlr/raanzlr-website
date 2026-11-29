import React, { useId } from "react";
import type { PostTable } from "../../lib/posts";
import { localized, renderRich } from "./ArticleRich";
import Rise from "./Rise";

/**
 * ArticleTable: a comparison table inside an article.
 *
 * - The header row stays in view: the table sits in its own scroll box that
 *   is never taller than most of the screen, and the header sticks to the top
 *   of that box. A short table simply shows in full.
 * - On a narrow screen the table keeps a readable minimum width and scrolls
 *   sideways, with the first column (the row names) pinned to the
 *   reading-start edge. The scroll box takes keyboard focus so it can be
 *   scrolled with the arrow keys.
 * - The highlighted column (the option the section recommends) is tinted
 *   from head to foot and marked with a signal line on its header.
 * - The row under the pointer lifts a shade.
 * - The source line sits under the table.
 *
 * It is a real <table> with column and row headers. Cells go through the
 * same inline markup as the article body (links and bold).
 *
 * Props
 * - table  the PostTable from the post
 * - isAr   read the Arabic columns, rows, title and source
 */
export interface ArticleTableProps {
  table: PostTable;
  isAr: boolean;
}

export default function ArticleTable({ table, isAr }: ArticleTableProps) {
  const titleId = useId();
  const columns = (isAr ? table.columns?.ar : table.columns?.en) ?? [];
  const rows = (isAr ? table.rows?.ar : table.rows?.en) ?? [];
  if (columns.length === 0 || rows.length === 0) return null;

  const title = localized(table.title, isAr);
  const source = localized(table.source, isAr);
  const hl = table.highlightColumn;

  return (
    <Rise as="figure" className="my-fib-34">
      {title ? (
        <figcaption id={titleId} className="t-title mb-fib-13 text-lg sm:text-xl">
          {title}
        </figcaption>
      ) : null}

      <div
        role="region"
        tabIndex={0}
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : isAr ? "جدول" : "Table"}
        className="max-h-[76.4svh] overflow-auto rounded-2xl border border-rule bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
      >
        <table className="w-full min-w-[36rem] border-separate border-spacing-0 text-start text-base leading-relaxed md:min-w-0">
          <thead>
            <tr>
              {columns.map((col, c) => (
                <th
                  key={c}
                  scope="col"
                  className={`sticky top-0 border-b border-rule-strong px-fib-13 py-fib-13 text-start align-bottom font-semibold text-ink ${
                    c === 0 ? "start-0 z-30 border-e border-e-rule" : "z-20"
                  } ${c === hl ? "bg-signal-soft shadow-[inset_0_2px_0_var(--signal)]" : "bg-paper-2"}`}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => {
              const edge = r === rows.length - 1 ? "" : "border-b border-rule";
              return (
                <tr key={r} className="group">
                  {row.map((cell, c) => {
                    const tone =
                      c === hl
                        ? "bg-signal-soft text-ink"
                        : "bg-paper group-hover:bg-paper-2";
                    return c === 0 ? (
                      <th
                        key={c}
                        scope="row"
                        className={`sticky start-0 z-10 border-e border-e-rule px-fib-13 py-fib-13 text-start align-top font-semibold text-ink ${edge} ${tone}`}
                      >
                        {renderRich(cell)}
                      </th>
                    ) : (
                      <td
                        key={c}
                        className={`px-fib-13 py-fib-13 align-top ${c === hl ? "" : "text-ink-2"} ${edge} ${tone}`}
                      >
                        {renderRich(cell)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {source ? (
        <p className="mt-fib-13 text-xs leading-relaxed text-ink-3">
          {isAr ? "المصدر: " : "Source: "}
          {renderRich(source)}
        </p>
      ) : null}
    </Rise>
  );
}
