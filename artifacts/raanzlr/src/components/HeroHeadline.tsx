import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { EASE_IN, EASE_OUT } from "../lib/motion";

/**
 * Rotating hero headline.
 *
 * Five approved phrases per language. Each is set on two tones: a quiet
 * lead-in and a full-strength payoff. A phrase holds for a few seconds, then
 * its words drop out of their baseline masks and the next phrase rises in.
 *
 * What this replaces: a typewriter. Typing left the h1 half-written (and
 * unreadable mid-word) for most of its cycle, and shipped an empty headline
 * in the prerendered HTML. Here the first phrase is complete in the HTML and
 * its entrance is a CSS animation that starts at first paint.
 *
 * The rotation is driven by the progress bar itself: the active segment's
 * `animationend` advances the phrase, so pausing that animation (pointer over
 * the headline, keyboard focus in the controls, or the pause button) pauses
 * the rotation with it. One source of truth, no timers to keep in sync.
 *
 * Every phrase is also rendered invisibly into the same grid cell, so the
 * block is always as tall as the tallest phrase at the current width and the
 * copy below never moves. The live phrase sits at the bottom of that space.
 */

type Phrase = { lead: string; accent: string };

// The previous static headline ("نبني ذكاءً اصطناعياً / يخدم أعمالك / فعلاً.")
// is intentionally excluded — the client flagged it as reading like AI copy.
const PHRASES_AR: Phrase[] = [
  { lead: "نبني ذكاءً اصطناعياً مصمماً", accent: "ليخدم أعمالك وفريقك" },
  { lead: "نطوّر حلولاً ذكية تساعد", accent: "عملك على نمو أسرع" },
  { lead: "نحوّل أفكارك إلى", accent: "حلول رقمية تعمل بذكاء" },
  { lead: "تقنية تجعل عملك", accent: "أسرع وأكثر كفاءة" },
  { lead: "نصمّم أنظمة رقمية ترفع", accent: "كفاءة شركتك ونموها" },
];

const PHRASES_EN: Phrase[] = [
  { lead: "We build AI engineered", accent: "to serve your business" },
  { lead: "We ship smart systems that", accent: "grow your business faster" },
  { lead: "We turn your ideas into", accent: "digital products that think" },
  { lead: "Technology that makes your", accent: "work faster and sharper" },
  { lead: "We design digital systems that", accent: "scale your company" },
];

/** How long a phrase stays before the next one, in milliseconds. */
const HOLD_MS = 4600;

const split = (s: string) => s.split(/\s+/).filter(Boolean);

/** One line of the headline, word by word, each word in its own mask. */
function Line({
  text,
  offset,
  firstPaint,
  reduce,
  className,
}: {
  text: string;
  /** Index of this line's first word within the whole phrase (for the stagger). */
  offset: number;
  /**
   * The phrase the prerender wrote. Its entrance is the CSS `rise-in`
   * animation, which starts at first paint instead of waiting for hydration;
   * framer-motion only takes over for its exit.
   */
  firstPaint: boolean;
  reduce: boolean;
  className: string;
}) {
  const words = split(text);
  return (
    <span className={`block ${className}`}>
      {words.map((w, i) => {
        const n = offset + i;
        return (
          <React.Fragment key={`${w}-${i}`}>
            <span className="word-mask">
              <motion.span
                className={firstPaint ? "rise-in inline-block" : "inline-block"}
                style={{ "--i": n } as React.CSSProperties}
                initial={firstPaint ? false : reduce ? { opacity: 0 } : { y: "108%" }}
                animate={
                  reduce
                    ? { opacity: 1, transition: { duration: 0.2 } }
                    : { y: "0%", transition: { duration: 0.85, ease: EASE_OUT, delay: n * 0.035 } }
                }
                exit={
                  reduce
                    ? { opacity: 0, transition: { duration: 0.12 } }
                    : { y: "-108%", transition: { duration: 0.32, ease: EASE_IN, delay: n * 0.012 } }
                }
              >
                {w}
              </motion.span>
            </span>
            {i < words.length - 1 ? " " : null}
          </React.Fragment>
        );
      })}
    </span>
  );
}

export default function HeroHeadline({
  isAr,
  onUserPause,
  suspended = false,
}: {
  isAr: boolean;
  /** Called when the visitor pauses or resumes hero motion with the button. */
  onUserPause?: (paused: boolean) => void;
  /** True while the hero is off screen: the rotation waits instead of running unseen. */
  suspended?: boolean;
}) {
  const phrases = isAr ? PHRASES_AR : PHRASES_EN;
  const reduce = useReducedMotion() ?? false;

  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [held, setHeld] = useState(false);
  // True only until the first change of phrase.
  const firstPaint = useRef(true);

  const current = phrases[index % phrases.length];
  const leadCount = split(current.lead).length;

  const go = useCallback(
    (i: number) => {
      firstPaint.current = false;
      setIndex(((i % phrases.length) + phrases.length) % phrases.length);
    },
    [phrases.length],
  );

  // Restart from the first phrase when the language switches.
  const lang = isAr ? "ar" : "en";
  const prevLang = useRef(lang);
  useEffect(() => {
    if (prevLang.current !== lang) {
      prevLang.current = lang;
      firstPaint.current = false;
      setIndex(0);
    }
  }, [lang]);

  const paused = userPaused || held || suspended;

  return (
    <div
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
    >
      <div className="grid">
        {/* Height reservation: every phrase, invisible, in the same cell. */}
        {phrases.map((p, i) => (
          <span
            key={i}
            aria-hidden
            className="t-display invisible col-start-1 row-start-1 select-none"
          >
            <span className="block">{p.lead}</span>
            <span className="block">{p.accent}</span>
          </span>
        ))}

        <h1 className="t-display col-start-1 row-start-1 self-end">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={`${lang}-${index}`} className="block">
              <Line
                text={current.lead}
                offset={0}
                firstPaint={firstPaint.current}
                reduce={reduce}
                className="text-ink-3"
              />{" "}
              <Line
                text={current.accent}
                offset={leadCount}
                firstPaint={firstPaint.current}
                reduce={reduce}
                className="text-ink"
              />
            </motion.span>
          </AnimatePresence>
        </h1>
      </div>

      {/* Rotation progress, phrase picker and pause control. */}
      <div
        className={`settle-in mt-fib-21 flex items-center gap-fib-5 ${paused ? "seg-paused" : ""}`}
        style={{ "--i": 0, "--hold": `${HOLD_MS}ms` } as React.CSSProperties}
      >
        {phrases.map((_, i) => {
          const active = i === index % phrases.length;
          return (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={isAr ? `العبارة ${i + 1}` : `Headline ${i + 1}`}
              aria-current={active}
              className="focus-ring group flex h-11 w-9 items-center sm:w-11"
            >
              <span className="relative block h-[3px] w-full overflow-clip rounded-full bg-rule-strong transition-colors duration-200 group-hover:bg-ink-3">
                {active && (
                  <span
                    key={`${lang}-${index}`}
                    className="seg-fill absolute inset-0 rounded-full bg-signal"
                    onAnimationEnd={() => go(index + 1)}
                  />
                )}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => {
            const next = !userPaused;
            setUserPaused(next);
            onUserPause?.(next);
          }}
          aria-pressed={userPaused}
          aria-label={
            userPaused
              ? isAr
                ? "تشغيل الحركة"
                : "Play motion"
              : isAr
                ? "إيقاف الحركة مؤقتاً"
                : "Pause motion"
          }
          className="focus-ring ms-fib-5 flex h-11 w-11 items-center justify-center rounded-md text-ink-3 transition-colors duration-200 hover:text-ink"
        >
          {userPaused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
        </button>
      </div>
    </div>
  );
}
