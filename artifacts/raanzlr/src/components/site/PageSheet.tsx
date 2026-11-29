import React from "react";
import PageBackdrop from "./PageBackdrop";

/**
 * PageSheet: everything after a PageHero rides on this. It is the "sheet"
 * from the home page: a paper surface with rounded top corners that overlaps
 * the foot of the dark hero, with the living PageBackdrop pinned behind its
 * sections.
 *
 * A page is normally written as
 *
 *   <div className="relative isolate bg-canvas text-ink">
 *     <SEO ... />
 *     <PageHero ... />
 *     <PageSheet>
 *       <section className="section-pad"> ... </section>
 *       <ClosingBand ... />
 *     </PageSheet>
 *   </div>
 *
 * The sections are wrapped in a positioned box, so they always paint above
 * the backdrop without each one needing `relative`. Keep their backgrounds
 * transparent or translucent so the backdrop shows through.
 *
 * Props
 * - children   the page sections
 * - className  extra classes for the sheet
 * - backdrop   set false to leave the living background out (default true)
 */
export interface PageSheetProps {
  children: React.ReactNode;
  className?: string;
  backdrop?: boolean;
}

export default function PageSheet({ children, className = "", backdrop = true }: PageSheetProps) {
  return (
    <div
      className={`relative z-10 -mt-7 rounded-t-[1.75rem] border-t border-rule bg-paper ${className}`}
    >
      {backdrop && <PageBackdrop className="rounded-t-[1.75rem]" />}
      <div className="relative">{children}</div>
    </div>
  );
}
