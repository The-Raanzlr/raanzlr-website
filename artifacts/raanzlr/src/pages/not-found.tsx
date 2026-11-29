import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "../components/LocalizedLink";
import { useLang } from "../contexts/LanguageContext";
import SEO from "../components/SEO";
import MagneticButton from "../components/MagneticButton";
import PageHero from "../components/site/PageHero";
import PageSheet from "../components/site/PageSheet";
import SectionHead from "../components/site/SectionHead";
import RevealImage from "../components/site/RevealImage";
import Drift from "../components/site/Drift";
import Rise from "../components/site/Rise";
import { EASE_OUT } from "../lib/motion";

/**
 * Page not found.
 *
 * A compact hero on the signal lines: the number set large and hollow, with
 * a signal that runs out from it, beats once and breaks off. Then the ways
 * back, as a gallery of picture links on the sheet.
 */

/** `wide` marks the pictures that are 1600 x 893; the others are 1400 x 781. */
const HELPFUL_LINKS = [
  { to: "/services", en: "Services", ar: "الخدمات", image: "/services/workflow-automation.webp", wide: false },
  { to: "/industries", en: "Industries", ar: "القطاعات", image: "/industries/finance.webp", wide: true },
  { to: "/markets", en: "Markets", ar: "الأسواق", image: "/markets/europe.webp", wide: true },
  { to: "/insights", en: "Insights", ar: "المدونة", image: "/industries/education.webp", wide: true },
  { to: "/faq", en: "FAQ", ar: "الأسئلة الشائعة", image: "/services/consulting.webp", wide: false },
  { to: "/contact", en: "Contact", ar: "تواصل معنا", image: "/services/ai-chatbots.webp", wide: false },
];

const arrow =
  "ease-move h-5 w-5 flex-none text-signal-text [--ease-ms:300ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5";

/**
 * The number, and the signal that does not arrive: a line leaves the number,
 * beats once, reaches a break and goes quiet. It draws once and stops. In
 * Arabic the line mirrors so it still leaves from the number; the numerals
 * themselves are never mirrored.
 */
function LostSignal() {
  const reduce = useReducedMotion();
  const still = { duration: 0 };
  return (
    <div className="flex w-full items-center gap-fib-13 sm:gap-fib-21">
      {/* Hollow in both languages: these are digits, so the outline has no
          letter joins to cut across. */}
      <p
        dir="ltr"
        className="flex-none text-[length:clamp(4.75rem,13vw,9.5rem)] font-bold leading-none tracking-[-0.04em]"
        style={{
          fontFamily: "var(--app-font-display)",
          color: "transparent",
          WebkitTextStroke: "1.5px var(--ink-2)",
        }}
      >
        404
      </p>
      <svg
        viewBox="0 0 520 64"
        preserveAspectRatio="xMinYMid meet"
        className="h-10 min-w-0 max-w-[34rem] flex-1 sm:h-14 rtl:-scale-x-100"
        aria-hidden="true"
        focusable="false"
        fill="none"
      >
        {/* the signal on its way */}
        <motion.path
          d="M 2 32 H 128 l 11 -24 l 17 46 l 13 -34 l 9 20 l 9 -8 H 262"
          stroke="var(--signal)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={
            reduce
              ? still
              : {
                  pathLength: { duration: 1.5, ease: EASE_OUT, delay: 0.35 },
                  opacity: { duration: 0.2, delay: 0.35 },
                }
          }
        />
        {/* where it breaks */}
        <motion.circle
          cx={278}
          cy={32}
          r={6}
          stroke="var(--signal)"
          strokeWidth={1.5}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={reduce ? still : { duration: 0.45, ease: EASE_OUT, delay: 1.45 }}
        />
        {/* what never arrived */}
        <motion.path
          d="M 300 32 H 518"
          stroke="var(--ink-3)"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeDasharray="2 10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={reduce ? still : { duration: 0.6, delay: 1.7 }}
        />
      </svg>
    </div>
  );
}

export default function NotFound() {
  const { isAr, localizedPath } = useLang();

  return (
    <div className="relative isolate bg-canvas text-ink">
      <SEO
        title="404: Page Not Found · Raanzlr"
        titleAr="404: الصفحة غير موجودة · Raanzlr"
        description="The page you're looking for doesn't exist or has moved."
        descriptionAr="الصفحة التي تبحث عنها غير موجودة أو تم نقلها."
        path="/404"
        noIndex
      />

      <PageHero
        size="compact"
        title={isAr ? "الصفحة غير موجودة" : "Page not found"}
        lead={
          isAr
            ? "الصفحة التي تبحث عنها غير موجودة أو تم نقلها. لنُعدك إلى المسار الصحيح."
            : "The page you're looking for doesn't exist or has moved. Let's get you back on track."
        }
        above={<LostSignal />}
      >
        <MagneticButton to={localizedPath("/")}>
          {isAr ? "العودة للرئيسية" : "Back to Home"}
        </MagneticButton>
        <MagneticButton to={localizedPath("/contact")} variant="ghost">
          {isAr ? "تواصل معنا" : "Contact Us"}
        </MagneticButton>
      </PageHero>

      <PageSheet>
        {/* WAYS BACK: six picture links; the middle column drifts against
            the scroll. */}
        <section className="pb-[var(--section-gap)] pt-[calc(var(--section-gap)*0.618)]">
          <div className="shell">
            <SectionHead title={isAr ? "روابط مفيدة" : "Helpful links"} />
            <ul className="mt-fib-55 grid gap-x-fib-34 gap-y-fib-55 sm:grid-cols-2 lg:mt-fib-55 lg:grid-cols-3">
              {HELPFUL_LINKS.map((l, i) => (
                <li key={l.to}>
                  <Drift distance={i % 3 === 1 ? 26 : 0}>
                    <Link
                      to={localizedPath(l.to)}
                      className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
                    >
                      <RevealImage
                        src={l.image}
                        width={l.wide ? 1600 : 1400}
                        height={l.wide ? 893 : 781}
                        dark
                        from={i % 2 ? "end" : "start"}
                        delay={(i % 3) * 0.08}
                        className="aspect-[1.618/1] w-full"
                        imgClassName="ease-move [--ease-ms:700ms] group-hover:scale-105 group-focus-visible:scale-105"
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-canvas/70 via-transparent to-transparent" />
                      </RevealImage>
                      <Rise
                        delay={(i % 3) * 0.08 + 0.1}
                        className="flex min-h-14 items-center justify-between gap-fib-13 border-b border-rule pt-fib-13 group-hover:border-signal"
                      >
                        <span className="t-title">{isAr ? l.ar : l.en}</span>
                        <ArrowUpRight className={arrow} aria-hidden />
                      </Rise>
                    </Link>
                  </Drift>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </PageSheet>
    </div>
  );
}
