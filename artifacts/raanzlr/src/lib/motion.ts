/**
 * Motion tokens for the site. One rhythm everywhere: arrivals ease out
 * exponentially, nothing bounces, and exits run shorter than entrances.
 *
 * Durations are in seconds (framer-motion's unit). The CSS twins of these
 * values live in index.css as --ease-out / --dur-*.
 */

type Bezier = [number, number, number, number];

/** Arrivals: fast start, long settle. */
export const EASE_OUT: Bezier = [0.16, 1, 0.3, 1];
/** Exits. */
export const EASE_IN: Bezier = [0.7, 0, 0.84, 0];
/** Toggles and anything that travels both ways. */
export const EASE_IN_OUT: Bezier = [0.65, 0, 0.35, 1];

export const DUR = {
  micro: 0.12,
  short: 0.22,
  long: 0.42,
  reveal: 0.8,
} as const;

/** Pointer-following elements: quick to catch up, no overshoot. */
export const SPRING_FOLLOW = { stiffness: 260, damping: 30, mass: 0.6 } as const;
/** Scroll-linked values: removes wheel-step jitter without feeling laggy. */
export const SPRING_SCROLL = { stiffness: 140, damping: 26, mass: 0.4 } as const;

/** Viewport margin that starts a reveal a little after the element enters. */
export const IN_VIEW = { once: true, margin: "0px 0px -12% 0px" } as const;
