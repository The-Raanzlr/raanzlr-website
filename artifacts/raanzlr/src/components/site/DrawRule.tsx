import React, { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { EASE_OUT, IN_VIEW } from "../../lib/motion";

/**
 * DrawRule: a hairline that draws itself from the reading-start edge the
 * first time it scrolls into view. Use it where a section or a row would
 * otherwise have a plain top border, when the arrival should be seen.
 *
 * Decorative (aria-hidden). The hidden state is an inline `opacity:0`, which
 * the no-JS rule in index.css un-hides. Under reduced motion the line simply
 * fades in at full length.
 *
 * Props
 * - tone       "rule" (default, the strong hairline colour) or "signal"
 * - delay      seconds to wait after entering the viewport (default 0)
 * - className  classes for the line's box: margins, width, absolute position
 */
export interface DrawRuleProps {
  tone?: "rule" | "signal";
  delay?: number;
  className?: string;
}

export default function DrawRule({ tone = "rule", delay = 0, className = "" }: DrawRuleProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, IN_VIEW);
  return (
    <span ref={ref} aria-hidden className={`block h-px ${className}`}>
      <motion.span
        className={`block h-px origin-left rtl:origin-right ${
          tone === "signal" ? "bg-signal" : "bg-rule-strong"
        }`}
        initial={{ opacity: 0, scaleX: 0 }}
        animate={seen ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0 }}
        transition={
          reduce
            ? { scaleX: { duration: 0 }, opacity: { duration: 0.2 } }
            : { scaleX: { duration: 1.1, ease: EASE_OUT, delay }, opacity: { duration: 0.2, delay } }
        }
      />
    </span>
  );
}
