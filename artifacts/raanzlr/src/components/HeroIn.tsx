import React, { ElementType, ReactNode } from "react";

interface HeroInProps {
  as?: ElementType;
  /** Seconds before the slide starts. */
  delay?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Above-the-fold text that is readable in the static HTML.
 *
 * The heroes used framer-motion with `opacity: 0`, so the prerendered text
 * stayed invisible until the JavaScript had loaded: about five seconds on a
 * mid-range phone. This slides the text into place with a CSS animation that
 * starts at first paint and never hides it. Keep Reveal for content further
 * down the page.
 */
export default function HeroIn({ as: Tag = "div", delay = 0, className = "", children }: HeroInProps) {
  return (
    <Tag className={`hero-in ${className}`.trim()} style={delay ? { animationDelay: `${delay}s` } : undefined}>
      {children}
    </Tag>
  );
}
