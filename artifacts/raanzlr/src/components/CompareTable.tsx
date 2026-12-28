import React from "react";

interface CompareTableProps {
  /** Heading of the row names, then of the two value columns. */
  columns: [string, string, string];
  rows: { name: string; a: React.ReactNode; b: React.ReactNode }[];
}

/**
 * Three-column text table. Below `md` each row becomes a card with its column
 * names repeated inside; the roles keep it a table for screen readers either way.
 */
export default function CompareTable({ columns, rows }: CompareTableProps) {
  const [nameHead, headA, headB] = columns;
  return (
    <table role="table" className="block w-full text-start leading-relaxed md:table md:table-fixed md:border-collapse">
      <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
        <tr role="row" className="md:border-b md:border-foreground/15">
          <th role="columnheader" scope="col" className="w-1/5 px-4 py-4 text-start text-sm font-medium text-foreground/70">
            {nameHead}
          </th>
          <th role="columnheader" scope="col" className="px-4 py-4 text-start font-display font-semibold text-foreground">
            {headA}
          </th>
          <th role="columnheader" scope="col" className="px-4 py-4 text-start font-display font-semibold text-cyan-300">
            {headB}
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="block space-y-4 md:table-row-group">
        {rows.map((row) => (
          <tr
            key={row.name}
            role="row"
            className="block rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-5 md:table-row md:rounded-none md:border-0 md:border-b md:bg-transparent"
          >
            <th role="rowheader" scope="row" className="block text-start font-display font-semibold text-foreground md:table-cell md:px-4 md:py-5 md:align-top md:text-sm">
              {row.name}
            </th>
            <td role="cell" className="mt-4 block text-foreground/70 md:table-cell md:px-4 md:py-5 md:align-top">
              <span className="mb-0.5 block text-xs text-foreground/70 md:hidden" aria-hidden>
                {headA}
              </span>
              {row.a}
            </td>
            <td role="cell" className="mt-4 block text-foreground/80 md:table-cell md:px-4 md:py-5 md:align-top">
              <span className="mb-0.5 block text-xs text-cyan-300 md:hidden" aria-hidden>
                {headB}
              </span>
              {row.b}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
