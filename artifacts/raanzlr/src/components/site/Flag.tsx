import React from "react";

/**
 * Flag: a small status pill, for example a service's availability, set in
 * the slot above a PageHero heading or on a card.
 *
 * It is set in sentence case at a readable size, never as a tiny uppercase
 * letter-spaced label: copy that is stored in capitals is shown with only
 * its first letter capitalised (a CSS presentation; the string itself is
 * untouched, and Arabic is unaffected).
 *
 * Props
 * - children   the label
 * - tone       "signal" (lit, with a dot) or "quiet" (default, a hairline)
 * - className  extra classes
 */
export interface FlagProps {
  children: React.ReactNode;
  tone?: "signal" | "quiet";
  className?: string;
}

export default function Flag({ children, tone = "quiet", className = "" }: FlagProps) {
  const lit = tone === "signal";
  return (
    <span
      className={`inline-flex min-h-7 items-center gap-fib-8 rounded-full border px-fib-13 text-xs font-medium leading-none ${
        lit ? "border-signal/50 bg-signal-soft text-signal-text" : "border-rule-strong text-ink-2"
      } ${className}`}
    >
      {lit ? <span aria-hidden className="h-1.5 w-1.5 flex-none rounded-full bg-signal" /> : null}
      <span className="inline-block lowercase first-letter:uppercase">{children}</span>
    </span>
  );
}
