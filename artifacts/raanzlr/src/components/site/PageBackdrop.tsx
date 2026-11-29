import React from "react";
import SignalBackdrop from "../home/SignalBackdrop";

/**
 * PageBackdrop: the living background behind a page's sections, the same one
 * the home page uses. Two very soft pools of light drift behind a field of
 * slow signal lines, and the whole layer stays pinned to the screen while the
 * sections scroll over it.
 *
 * How to use it
 *
 *   <div className="relative bg-paper">
 *     <PageBackdrop />
 *     <section className="relative"> ... </section>
 *     <section className="relative"> ... </section>
 *   </div>
 *
 * Rules that make it work
 * - It must be the FIRST child of its container, and the container must be
 *   taller than one screen and must not set `overflow: hidden` (that would
 *   break the pin; `overflow: clip` is fine).
 * - Every sibling after it needs `position: relative` (class `relative`), or
 *   it paints underneath the backdrop.
 * - Keep section backgrounds transparent or translucent (`bg-paper-2/50`),
 *   otherwise they cover it. Dark islands such as ClosingBand are the
 *   exception: they are meant to cover it.
 * - `PageSheet` already does all of the above; reach for this component
 *   directly only when a page needs a different container.
 *
 * It is decorative (aria-hidden, no pointer events), follows the theme
 * through the tokens, stops drawing when off screen and holds one still
 * frame under reduced motion.
 *
 * Props
 * - className  extra classes for the pinned layer, for example the same
 *              corner radius as the container (`rounded-t-[1.75rem]`)
 */
export default function PageBackdrop({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none sticky top-0 z-0 -mb-[100svh] h-[100svh] overflow-clip ${className}`}
    >
      <span className="backdrop-glow -top-[24%] end-[-16%]" />
      <span className="backdrop-glow is-violet -bottom-[28%] start-[-16%]" />
      <SignalBackdrop className="absolute inset-0" />
    </div>
  );
}
