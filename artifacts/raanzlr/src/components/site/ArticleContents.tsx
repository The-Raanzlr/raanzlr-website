import React, { useEffect, useId, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { Plus } from "lucide-react";
import { EASE_OUT, SPRING_SCROLL } from "../../lib/motion";

/**
 * ArticleContents: the contents list of an article, and (as the named export
 * ArticleProgress) the line that shows how far through it the reader is.
 *
 * ArticleContents
 * - On wide screens (64rem and up) put it in a sticky column beside the
 *   article. A hairline runs down its reading-start edge and fills with the
 *   signal colour as the article is read; a mark slides to the section that
 *   is on screen, which is also exposed with aria-current.
 * - Below 64rem it is a single row that opens to show the list, so it never
 *   pushes the article down the page.
 * - Every entry is a real in-page link with a 44px target, and the links are
 *   always in the HTML whether the list is open or not.
 *
 * ArticleProgress
 * - A thin signal line across the top of the screen that grows with the
 *   reader's place in the article. The site header has its own page line and
 *   slides away on the way down; this one is shown exactly while the header
 *   is away, so there is always one line and never two.
 * - It is a progress indicator, so it keeps working under reduced motion
 *   (it then follows the scroll directly, without easing).
 *
 * Props (ArticleContents)
 * - items      [{ id, label }]: the id of each section element and its name
 * - label      the list's name, shown as its heading and used as aria-label
 * - target     ref to the element whose reading progress fills the hairline
 * - className  classes for the <nav>
 *
 * Props (ArticleProgress)
 * - target     ref to the article element being read
 */
export interface ArticleContentsItem {
  id: string;
  label: string;
}

export interface ArticleContentsProps {
  items: readonly ArticleContentsItem[];
  label: string;
  target: React.RefObject<HTMLElement | null>;
  className?: string;
}

// 0 when the article's top reaches the middle of the screen, 1 when its end
// has come most of the way up: "read", not merely "scrolled past".
const READ_OFFSET = ["start 0.5", "end 0.85"] as const;

export default function ArticleContents({ items, label, target, className = "" }: ArticleContentsProps) {
  const reduce = useReducedMotion();
  const listId = useId();
  const markId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  const { scrollYProgress } = useScroll({ target, offset: [...READ_OFFSET] });
  const fill = useSpring(scrollYProgress, SPRING_SCROLL);

  const idKey = items.map((item) => item.id).join("|");
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      // a band a third of the way down the screen, where reading happens
      { rootMargin: "-30% 0px -62% 0px" },
    );
    for (const id of idKey.split("|")) {
      const el = id ? document.getElementById(id) : null;
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [idKey]);

  return (
    <nav aria-label={label} className={className}>
      <div className="rounded-2xl border border-rule bg-paper-2/70 lg:rounded-none lg:border-0 lg:bg-transparent">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={listId}
          className="focus-ring flex min-h-[3.25rem] w-full items-center justify-between gap-fib-13 px-fib-21 text-start text-base font-semibold text-ink lg:hidden"
        >
          {label}
          <Plus
            aria-hidden
            className={`ease-move h-4 w-4 flex-none text-ink-3 [--ease-ms:300ms] ${open ? "rotate-45" : ""}`}
          />
        </button>
        <p aria-hidden className="hidden text-base font-semibold text-ink lg:block">
          {label}
        </p>

        <div
          id={listId}
          className={`ease-rows grid [--ease-ms:300ms] lg:visible lg:mt-fib-13 lg:grid-rows-[1fr] ${
            open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <div className="relative mx-fib-21 mb-fib-13 lg:mx-0 lg:mb-0">
              <span aria-hidden className="absolute inset-y-0 start-0 w-px bg-rule" />
              <motion.span
                aria-hidden
                className="absolute inset-y-0 start-0 hidden w-px origin-top bg-signal lg:block"
                style={{ scaleY: reduce ? scrollYProgress : fill }}
              />
              <ol>
                {items.map((item) => {
                  const current = active === item.id;
                  return (
                    <li key={item.id} className="relative">
                      {current ? (
                        <motion.span
                          layoutId={markId}
                          aria-hidden
                          className="absolute inset-y-2 -start-px w-[3px] rounded-full bg-signal"
                          transition={reduce ? { duration: 0 } : { duration: 0.45, ease: EASE_OUT }}
                        />
                      ) : null}
                      <a
                        href={`#${item.id}`}
                        aria-current={current ? "location" : undefined}
                        className={`focus-ring flex min-h-11 items-center py-fib-8 ps-fib-13 text-base leading-snug ${
                          current ? "text-ink" : "text-ink-3 hover:text-ink"
                        }`}
                      >
                        {item.label}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export function ArticleProgress({ target }: { target: React.RefObject<HTMLElement | null> }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset: [...READ_OFFSET] });
  const smooth = useSpring(scrollYProgress, SPRING_SCROLL);

  // Mirrors the header: away on the way down (once clear of the top), back on
  // the way up. This line is shown while the header is away.
  const { scrollY } = useScroll();
  const lastY = useRef(0);
  const [shown, setShown] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = lastY.current;
    lastY.current = y;
    if (y > 320 && y > previous + 4) setShown(true);
    else if (y < previous - 4 || y <= 320) setShown(false);
  });

  return (
    <div
      aria-hidden
      className={`ease-fade pointer-events-none fixed inset-x-0 top-0 z-40 h-[3px] [--ease-ms:400ms] ${
        shown ? "opacity-100" : "opacity-0"
      }`}
    >
      <motion.div
        className="h-full origin-left bg-signal rtl:origin-right"
        style={{ scaleX: reduce ? scrollYProgress : smooth }}
      />
    </div>
  );
}
