import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { EASE_OUT, IN_VIEW } from "../../lib/motion";

/**
 * Rise: the site's standard entrance for anything that is not a heading.
 * The block fades in and settles upward a few pixels the first time it
 * scrolls into view. Headings use `Words` instead.
 *
 * The hidden state is an inline `opacity:0`, which the no-JS rule in
 * index.css un-hides, so the content is always in the prerendered HTML.
 * Under reduced motion the block only fades; it does not travel.
 *
 * Props
 * - children   what to reveal
 * - as         element to render: "div" (default), "p", "li", "ul", "ol",
 *              "span", "figure", "section" or "tr"
 * - className  classes for that element
 * - delay      seconds to wait after entering the viewport (default 0)
 * - y          pixels to travel (default 14)
 * - role       ARIA role, for the rare case where CSS changes the element's
 *              display (a table row laid out as a grid, for example)
 */

type Tag = "div" | "p" | "li" | "ul" | "ol" | "span" | "figure" | "section" | "tr";

export interface RiseProps {
  children: React.ReactNode;
  as?: Tag;
  className?: string;
  delay?: number;
  y?: number;
  /** ARIA role, for the rare case the element's display is changed with CSS. */
  role?: string;
}

export default function Rise({ children, as = "div", className, delay = 0, y = 14, role }: RiseProps) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as] as React.ElementType;
  return (
    <MotionTag
      className={className}
      role={role}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={IN_VIEW}
      transition={
        reduce
          ? { y: { duration: 0 }, opacity: { duration: 0.2 } }
          : { duration: 0.7, ease: EASE_OUT, delay }
      }
    >
      {children}
    </MotionTag>
  );
}
