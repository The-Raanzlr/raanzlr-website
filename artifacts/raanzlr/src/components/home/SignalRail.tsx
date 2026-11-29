import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Page-section index for wide screens: a hairline in the reading-start gutter
 * with one mark per section. The ring sits on the section being read and
 * slides to the next as the page scrolls.
 *
 * It is navigation, not ornament: every mark is a real in-page link with a
 * 44px target, its name appears on hover and keyboard focus, and the current
 * one is exposed with aria-current. Below 80rem there is no gutter to put it
 * in, so it is not rendered and the page loses nothing.
 */

export interface RailItem {
  /** id of the section element this mark points at */
  id: string;
  label: string;
}

export default function SignalRail({ items, label }: { items: RailItem[]; label: string }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<string | null>(null);
  // The hero is a full-bleed film: the index waits until the page has moved on.
  const [past, setPast] = useState(false);

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      // a band just above the middle of the screen
      { rootMargin: "-42% 0px -52% 0px" },
    );
    for (const item of items) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav
      aria-label={label}
      className={`fixed top-1/2 z-30 hidden -translate-y-1/2 transition-opacity duration-500 xl:block ${
        past ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      style={{ insetInlineStart: "max(0.375rem, calc((100vw - 80rem) / 2 - 4.5rem))" }}
    >
      <div className="relative">
        <span aria-hidden className="absolute inset-y-5 start-[1.34375rem] w-px bg-rule" />
        <ul className="relative">
          {items.map((item) => {
            const current = active === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={current ? "true" : undefined}
                  className="focus-ring group relative flex h-11 items-center"
                >
                  <span className="relative flex h-11 w-11 flex-none items-center justify-center">
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                        current ? "bg-signal" : "bg-ink-3 group-hover:bg-ink"
                      }`}
                    />
                    {current && (
                      <motion.span
                        layoutId="rail-ring"
                        className="absolute h-4 w-4 rounded-full border border-signal"
                        transition={
                          reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 34 }
                        }
                      />
                    )}
                  </span>
                  <span
                    className={`pointer-events-none whitespace-nowrap rounded-md bg-paper px-2 py-1 text-[0.8125rem] font-medium opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 ${
                      current ? "text-ink 2xl:opacity-100" : "text-ink-2"
                    }`}
                  >
                    {item.label}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
