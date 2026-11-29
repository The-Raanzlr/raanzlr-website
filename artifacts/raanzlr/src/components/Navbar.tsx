import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { Menu, X } from "lucide-react";
import { useLang } from "../contexts/LanguageContext";
import { trackCta } from "../lib/analytics";
import { EASE_OUT, SPRING_SCROLL } from "../lib/motion";
import LanguageToggle from "./LanguageToggle";
import ThemeToggle from "./ThemeToggle";

/**
 * Site header.
 *
 * At the top of a page it is a bare row over the content. Once the page has
 * scrolled it becomes a floating bar: a blurred sheet with a hairline edge
 * and, along its lower edge, a signal-coloured line showing how far down the
 * page you are. It slides away while you scroll down and returns the moment
 * you scroll up.
 *
 * Every page opens on a dark stage in both themes (the home film, or a
 * PageHero marked `data-dark-hero`), so while the header sits over it the
 * header itself is switched to the dark tokens (class `dark`), which also
 * swaps the wordmark. Past the hero it follows the page theme again.
 */

const NAV_LINKS = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "services", href: "/services" },
  { key: "industries", href: "/industries" },
  { key: "markets", href: "/markets" },
  { key: "case-studies", href: "/case-studies" },
  { key: "insights", href: "/insights" },
];

const NAV_LABELS: Record<string, { en: string; ar: string }> = {
  home: { en: "Home", ar: "الرئيسية" },
  services: { en: "Services", ar: "الخدمات" },
  industries: { en: "Industries", ar: "القطاعات" },
  markets: { en: "Markets", ar: "الأسواق" },
  "case-studies": { en: "Solution Scenarios", ar: "سيناريوهات الحلول" },
  insights: { en: "Insights", ar: "المدونة" },
  about: { en: "About", ar: "من نحن" },
};

export default function Navbar() {
  const { isAr, localizedPath } = useLang();
  const reduce = useReducedMotion();
  const location = useLocation();
  const currentPath = location.pathname.replace(/^\/(en|ar)(?=\/|$)/, "") || "/";
  const isHome = currentPath === "/";

  const [scrolled, setScrolled] = useState(false);
  const [overHero, setOverHero] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);
  // Where the page's dark hero ends, in page pixels. null means "not measured
  // yet", which is read as one viewport height.
  const heroEnd = useRef<number | null>(null);
  const isOverHero = (y: number) => y < (heroEnd.current ?? window.innerHeight) - 96;

  const { scrollY, scrollYProgress } = useScroll();
  const read = useSpring(scrollYProgress, SPRING_SCROLL);

  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = lastY.current;
    lastY.current = y;
    setScrolled(y > 24);
    setOverHero(isOverHero(y));
    // Away on the way down (once clear of the top), back on the way up.
    if (y > 320 && y > previous + 4) setHidden(true);
    else if (y < previous - 4 || y <= 320) setHidden(false);
  });

  useEffect(() => {
    setOpen(false);
    setHidden(false);
  }, [location.pathname]);

  // Find the page's dark hero (the element marked `data-dark-hero`) and note
  // where it ends. Measured again when the window or the hero changes size,
  // and when a lazily loaded page arrives after this effect has already run.
  // The home hero carries no mark: it is one viewport tall by construction.
  // A page with no dark hero gets 0, so the header follows the page theme.
  useEffect(() => {
    heroEnd.current = null;
    let hero: Element | null = null;
    const sizes = new ResizeObserver(() => measure());
    function measure() {
      const found = document.querySelector("[data-dark-hero]");
      if (found !== hero) {
        if (hero) sizes.unobserve(hero);
        if (found) sizes.observe(found);
        hero = found;
      }
      heroEnd.current = found
        ? found.getBoundingClientRect().bottom + window.scrollY
        : isHome
          ? null
          : 0;
      setOverHero(isOverHero(window.scrollY));
    }
    measure();
    const arrivals = new MutationObserver(measure);
    const main = document.querySelector("main");
    if (main) arrivals.observe(main, { childList: true });
    window.addEventListener("resize", measure);
    return () => {
      sizes.disconnect();
      arrivals.disconnect();
      window.removeEventListener("resize", measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, isHome]);

  // The page behind a full-screen menu should not scroll.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Never render the marketing navbar on the admin app. Belt and braces with App.tsx's
  // gate, so the admin never shows a second (site) header regardless of trailing slashes.
  if (/(^|\/)admin\/?$/.test(location.pathname)) return null;

  const onDarkStage = overHero && !open;
  const contactLabel = isAr ? "تواصل" : "Contact";

  return (
    <>
      <motion.header
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: hidden && !open ? "-120%" : 0, opacity: 1 }}
        transition={reduce ? { duration: 0 } : { duration: 0.5, ease: EASE_OUT }}
        className={`fixed inset-x-0 top-0 z-50 ${onDarkStage ? "dark" : ""}`}
      >
        <div
          className={`mx-auto max-w-[calc(80rem+2*var(--gutter))] transition-[padding,margin] duration-500 ease-out ${
            scrolled ? "mt-fib-8 px-fib-13 sm:px-fib-21" : "mt-0 px-0"
          }`}
        >
          <div
            className={`relative flex h-16 items-center justify-between gap-fib-13 overflow-clip border transition-[background-color,border-color,border-radius,padding] duration-500 ease-out ${
              scrolled
                ? "rounded-2xl border-rule bg-paper/85 px-fib-13 backdrop-blur-md sm:px-fib-21"
                : "rounded-none border-transparent bg-transparent px-[var(--gutter)]"
            }`}
          >
            {/* Logo */}
            <Link to={localizedPath("/")} className="focus-ring flex shrink-0 items-center gap-fib-8" aria-label="Raanzlr Home">
              <img src="/logo-raanzlr-80.webp" srcSet="/logo-raanzlr-80.webp 80w, /logo-raanzlr.webp 160w" sizes="(min-width: 640px) 62px, 41px" alt="Raanzlr logo" width="48" height="28" className={`h-6 w-auto sm:h-8 ${isAr ? "order-last" : "order-first"}`} />
              {/* Dark wordmark for light theme, light wordmark for dark theme */}
              <img src="/Raanzlr-280-dark.webp" srcSet="/Raanzlr-280-dark.webp 280w, /Raanzlr-dark.webp 560w" sizes="(min-width: 640px) 189px, 108px" alt="Raanzlr" width="189" height="28" className="h-4 w-auto sm:h-6 dark:hidden" />
              <img src="/Raanzlr-280.webp" srcSet="/Raanzlr-280.webp 280w, /Raanzlr.webp 560w" sizes="(min-width: 640px) 189px, 108px" alt="Raanzlr" width="189" height="28" className="hidden h-4 w-auto sm:h-6 dark:block" />
            </Link>

            {/* Desktop nav */}
            <nav className="hidden items-center gap-fib-2 lg:flex">
              {NAV_LINKS.map((l) => {
                const isActive = currentPath === l.href;
                const label = isAr ? NAV_LABELS[l.key].ar : NAV_LABELS[l.key].en;
                return (
                  <Link
                    key={l.key}
                    to={localizedPath(l.href)}
                    aria-current={isActive ? "page" : undefined}
                    className={`focus-ring relative whitespace-nowrap rounded-lg px-fib-13 py-fib-8 text-sm font-medium transition-colors duration-200 ${
                      isActive ? "text-ink" : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-lg bg-ink/[0.08]"
                        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 340, damping: 34 }}
                      />
                    )}
                    <span className="relative">{label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-fib-8 sm:gap-fib-8">
              <ThemeToggle />
              <LanguageToggle className="hidden sm:flex" />
              <Link
                to={localizedPath("/contact")}
                onClick={() => trackCta(contactLabel, "navbar")}
                className="btn btn-signal hidden min-h-10 px-fib-13 sm:inline-flex"
              >
                {contactLabel}
              </Link>
              <button
                type="button"
                onClick={() => setOpen(!open)}
                className="focus-ring flex h-11 w-11 items-center justify-center rounded-lg text-ink-2 transition-colors hover:text-ink lg:hidden"
                aria-label="Toggle menu"
                aria-expanded={open}
              >
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>

            {/* reading progress, only once the bar is floating */}
            <motion.span
              aria-hidden
              className={`absolute inset-x-0 bottom-0 h-px origin-left bg-signal transition-opacity duration-300 rtl:origin-right ${
                scrolled ? "opacity-100" : "opacity-0"
              }`}
              style={{ scaleX: read }}
            />
          </div>
        </div>
      </motion.header>

      {/* Mobile menu: a full-screen sheet with the links set large */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 overflow-y-auto bg-paper lg:hidden"
          >
            <div className="flex min-h-full flex-col px-[var(--gutter)] pb-fib-34 pt-fib-89">
              <nav className="flex flex-col">
                {NAV_LINKS.map((l, i) => {
                  const label = isAr ? NAV_LABELS[l.key].ar : NAV_LABELS[l.key].en;
                  const isActive = currentPath === l.href;
                  return (
                    <motion.div
                      key={l.key}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.05 + i * 0.04 }}
                      className="border-b border-rule"
                    >
                      <Link
                        to={localizedPath(l.href)}
                        aria-current={isActive ? "page" : undefined}
                        className={`t-title block py-fib-13 text-2xl ${isActive ? "text-signal-text" : "text-ink"}`}
                      >
                        {label}
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>
              <div className="mt-fib-34 flex flex-wrap items-center gap-fib-13">
                <ThemeToggle />
                <LanguageToggle />
                <Link
                  to={localizedPath("/contact")}
                  onClick={() => trackCta(isAr ? "تواصل" : "Contact", "navbar")}
                  className="btn btn-signal"
                >
                  {isAr ? "تواصل معنا" : "Contact Us"}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
