import { useSyncExternalStore } from "react";

/**
 * Lite mode: a calmer way of drawing the site for devices that cannot keep up.
 *
 * The full design runs a film, a living canvas behind the sections and several
 * effects tied to the scroll position. A fast phone or laptop handles all of
 * it. A weak phone does not, and a page that stutters is worse than a page
 * with less motion, so on those devices the costly, decorative parts stand
 * still: the background lines stop moving, the header loses its blur, the
 * paragraph that fills in as you read is simply shown, the demo console sits
 * flat instead of tipping in. Content, layout and the film are unchanged.
 *
 * A device lands in lite mode in one of two ways:
 * - before first paint, from a hint in index.html (very little memory, one or
 *   two processor cores, or the visitor asked the browser to save data);
 * - while browsing, when the governor below sees that scrolling stays under
 *   about 30 frames a second for a sustained stretch.
 *
 * It lasts for the browser session (sessionStorage), so later pages start
 * light. The class `lite` on <html> is the single source of truth: CSS reads
 * it directly, components read it through `useLite()`.
 */

const EVENT = "raanzlr:lite";
const KEY = "raanzlr-lite";

export function isLite(): boolean {
  return typeof document !== "undefined" && document.documentElement.classList.contains("lite");
}

export function setLite(): void {
  if (typeof document === "undefined" || isLite()) return;
  document.documentElement.classList.add("lite");
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    /* private mode: lite mode simply lasts for this page */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

/** True once the device has been put in lite mode. Always false on the server. */
export function useLite(): boolean {
  return useSyncExternalStore(subscribe, isLite, () => false);
}

/** Call `listener` when lite mode switches on. For code outside React. */
export function onLite(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  return subscribe(listener);
}

// A frame slower than this is a dropped frame even on a display that only
// refreshes 30 times a second (33.3 ms), such as a phone in low power mode.
const SLOW_MS = 34;
// Anything this long is a tab switch or a page load, not scrolling.
const IGNORE_MS = 400;
// 20 slow frames among the last 48 scrolling frames: about a second of plainly
// rough scrolling. A single hiccup (an image decoding, a section mounting)
// never fills that much of the window.
const WINDOW = 48;
const TRIP = 20;
// The first moments after a page opens are busy on every device.
const GRACE_MS = 2500;

/**
 * Watches frame times while the visitor scrolls and switches lite mode on if
 * the device is plainly struggling. It measures only during scrolling and
 * stops for good once it has decided, so it costs nothing at rest.
 */
export function startGovernor(): () => void {
  if (typeof window === "undefined" || isLite()) return () => {};

  const frames: number[] = [];
  let slow = 0;
  let raf = 0;
  let last = 0;
  let lastScroll = 0;
  let lastY = -1;
  let done = false;

  const stop = () => {
    done = true;
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", onScroll);
  };

  const tick = (now: number) => {
    raf = 0;
    if (done || document.visibilityState !== "visible") return;
    // A busy browser delivers scroll events far less often than once a frame,
    // so once started, follow the scroll position itself.
    const y = window.scrollY;
    if (y !== lastY) {
      lastY = y;
      lastScroll = now;
    }
    if (now - lastScroll > 400) {
      last = 0; // scrolling stopped: start a fresh measurement next time
      return;
    }
    if (last && now > GRACE_MS) {
      const gap = now - last;
      if (gap < IGNORE_MS) {
        const isSlow = gap > SLOW_MS ? 1 : 0;
        frames.push(isSlow);
        slow += isSlow;
        if (frames.length > WINDOW) slow -= frames.shift() ?? 0;
        if (frames.length === WINDOW && slow >= TRIP) {
          setLite();
          stop();
          return;
        }
      }
    }
    last = now;
    raf = requestAnimationFrame(tick);
  };

  function onScroll() {
    lastScroll = performance.now();
    if (!raf && !done) raf = requestAnimationFrame(tick);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  return stop;
}
