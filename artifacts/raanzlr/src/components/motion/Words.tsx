import React from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { EASE_OUT, IN_VIEW } from "../../lib/motion";

/**
 * Heading reveal: each word rises out of its own baseline mask, a few
 * hundredths of a second apart, the first time the heading scrolls into view.
 *
 * Splitting is by word, never by letter. Arabic shapes its letters by their
 * neighbours, so a per-letter split would break every word apart.
 *
 * The text stays a single readable run in the DOM (words joined by real
 * spaces), so crawlers and screen readers get the sentence unchanged. Each
 * word's hidden state is an inline `opacity:0`, which is exactly what the
 * no-JS rule in index.css un-hides for prerendered pages.
 */

const container: Variants = {
  hidden: {},
  show: (delay: number) => ({
    transition: { staggerChildren: 0.035, delayChildren: delay },
  }),
};

// The hidden state is identical with and without reduced motion, because it is
// what the prerender writes into the HTML: a client that hydrated with a
// different hidden state would keep the server's transform and never clear it.
// Reduced motion changes only how the word gets to its place (it does not move).
const word: Variants = {
  hidden: { opacity: 0, y: "105%" },
  show: { opacity: 1, y: "0%", transition: { duration: 0.8, ease: EASE_OUT } },
};

const wordReduced: Variants = {
  hidden: { opacity: 0, y: "105%" },
  show: { opacity: 1, y: "0%", transition: { y: { duration: 0 }, opacity: { duration: 0.2 } } },
};

type Tag = "h1" | "h2" | "h3" | "p" | "span" | "div";

interface WordsProps {
  text: string;
  as?: Tag;
  className?: string;
  /** Seconds to wait after entering the viewport. */
  delay?: number;
  id?: string;
}

export default function Words({ text, as = "h2", className, delay = 0, id }: WordsProps) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as] as React.ElementType;
  const words = text.split(/\s+/).filter(Boolean);
  const item = reduce ? wordReduced : word;

  return (
    <MotionTag
      id={id}
      className={className}
      variants={container}
      custom={delay}
      initial="hidden"
      whileInView="show"
      viewport={IN_VIEW}
    >
      {words.map((w, i) => (
        <React.Fragment key={`${w}-${i}`}>
          <span className="word-mask">
            <motion.span className="inline-block" variants={item}>
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </MotionTag>
  );
}
