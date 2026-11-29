import React from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "../LocalizedLink";
import Words from "../motion/Words";
import Rise from "./Rise";

/**
 * SectionHead: the heading block that opens a section. The heading rises in
 * word by word (`Words`, set in `.t-section`), an optional lead settles in
 * under it, and an optional link sits at the reading-end side on wide
 * screens and under the text on narrow ones.
 *
 * There is deliberately no small label above the heading.
 *
 * Props
 * - title           heading text (plain string; it is split by word)
 * - lead            optional lead paragraph; a string or inline nodes (it is
 *                   rendered inside a <p>, so no block elements)
 * - link            optional trailing link: { to, label }. `to` is a plain
 *                   path such as "/services"; the locale is added for you
 * - as              heading level: "h2" (default) or "h3"
 * - id              id for the heading, so the section can be linked to or
 *                   named with aria-labelledby
 * - className       classes for the whole block (margins, column span)
 * - titleClassName  extra classes for the heading, for example a max width
 */
export interface SectionHeadProps {
  title: string;
  lead?: React.ReactNode;
  link?: { to: string; label: string };
  as?: "h2" | "h3";
  id?: string;
  className?: string;
  titleClassName?: string;
}

const arrow =
  "ease-move h-4 w-4 text-signal-text [--ease-ms:300ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5";

export default function SectionHead({
  title,
  lead,
  link,
  as = "h2",
  id,
  className = "",
  titleClassName = "max-w-[43.2rem]",
}: SectionHeadProps) {
  return (
    <div className={`flex flex-col gap-fib-21 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="min-w-0">
        <Words as={as} id={id} text={title} className={`t-section ${titleClassName}`} />
        {lead ? (
          <Rise as="p" className="t-lead mt-fib-21 max-w-[43.2rem]" delay={0.15}>
            {lead}
          </Rise>
        ) : null}
      </div>
      {link ? (
        <Link
          to={link.to}
          className="focus-ring group inline-flex min-h-11 flex-none items-center gap-fib-8 self-start text-base font-semibold text-ink md:self-end"
        >
          <span className="link-draw">{link.label}</span>
          <ArrowUpRight className={arrow} aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}
