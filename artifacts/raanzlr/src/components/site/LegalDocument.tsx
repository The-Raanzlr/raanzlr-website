import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useSpring } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { useLang } from "../../contexts/LanguageContext";
import Words from "../motion/Words";
import { SPRING_SCROLL } from "../../lib/motion";
import PageHero from "./PageHero";
import PageSheet from "./PageSheet";
import DrawRule from "./DrawRule";
import Rise from "./Rise";

/**
 * LegalDocument: the layout shared by the privacy policy and the terms of
 * service. A compact PageHero (the title, the date, the opening paragraph)
 * and then one long reading column on the sheet.
 *
 * What it does
 * - The text is set for reading: a measure of about 70 characters, 17px,
 *   generous leading, one clear heading per clause.
 * - On wide screens a contents list sticks beside the column. It marks the
 *   clause being read (a band near the top of the screen decides which one)
 *   and a hairline above it fills as the document is read. On narrow screens
 *   the same list sits above the text.
 * - Each clause arrives under a rule that draws in; its heading rises word by
 *   word and its icon lights while that clause is the one being read.
 * - Lines stored with a leading bullet become a real list, an email address
 *   becomes a mail link, and a line with no Arabic letters on an Arabic page
 *   (the postal address) is isolated left to right so it keeps its order.
 *
 * The page keeps its own <SEO /> and wraps this in the usual page root:
 *
 *   <div className="relative isolate bg-canvas text-ink">
 *     <SEO pageKey="privacyPolicy" path="/privacy-policy" />
 *     <LegalDocument title=... intro=... sections=... ids=... navLabel=...>
 *       <MagneticButton to="/contact">...</MagneticButton>
 *     </LegalDocument>
 *   </div>
 *
 * Props
 * - title          the page's <h1>
 * - intro          the opening paragraph, shown as the hero lead
 * - updated        node for the slot above the heading (the "last updated" line)
 * - image          hero picture src
 * - imageWidth     intrinsic width of the picture in px (default 1400)
 * - imageHeight    intrinsic height of the picture in px (default 781)
 * - imagePosition  CSS object-position for the picture
 * - sections       the clauses: { icon, title, content } with content as lines
 * - ids            one id per clause, in order (plain ASCII, the same in both
 *                  languages, so a link to a clause survives a language switch)
 * - navLabel       accessible name of the contents list
 * - children       the closing action under the last clause
 */
export interface LegalSection {
  icon: LucideIcon;
  title: string;
  content: readonly string[];
}

export interface LegalDocumentProps {
  title: string;
  intro: string;
  updated?: React.ReactNode;
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  imagePosition?: string;
  sections: readonly LegalSection[];
  ids: readonly string[];
  navLabel: string;
  children?: React.ReactNode;
}

type Block = { kind: "text"; text: string } | { kind: "list"; items: string[] };

const BULLET = /^•\s*/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ARABIC = /[؀-ۿ]/;

/** Consecutive bullet lines become one list; everything else is a paragraph. */
function toBlocks(lines: readonly string[]): Block[] {
  const blocks: Block[] = [];
  for (const line of lines) {
    if (BULLET.test(line)) {
      const item = line.replace(BULLET, "");
      const last = blocks[blocks.length - 1];
      if (last && last.kind === "list") last.items.push(item);
      else blocks.push({ kind: "list", items: [item] });
    } else {
      blocks.push({ kind: "text", text: line });
    }
  }
  return blocks;
}

const bodyText = "t-body text-lg";

function Line({ text, rtl }: { text: string; rtl: boolean }) {
  if (EMAIL.test(text)) {
    return (
      <p>
        <a
          href={`mailto:${text}`}
          className="focus-ring inline-flex min-h-11 items-center text-lg font-semibold text-signal-text"
        >
          <span dir="ltr" className="link-draw">
            {text}
          </span>
        </a>
      </p>
    );
  }
  const latin = rtl && !ARABIC.test(text);
  return (
    <p className={bodyText}>
      {latin ? (
        <span dir="ltr" className="inline-block">
          {text}
        </span>
      ) : (
        text
      )}
    </p>
  );
}

function Clause({
  id,
  index,
  section,
  active,
  onActive,
  rtl,
}: {
  id: string;
  index: number;
  section: LegalSection;
  active: boolean;
  onActive: (i: number) => void;
  rtl: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  // A band in the upper part of the screen: the clause crossing it is the
  // one being read.
  const reading = useInView(ref, { margin: "-26% 0px -64% 0px" });
  useEffect(() => {
    if (reading) onActive(index);
  }, [reading, index, onActive]);

  const Icon = section.icon;
  const titleId = `${id}-title`;

  return (
    <section ref={ref} id={id} aria-labelledby={titleId} className="scroll-mt-fib-89 pb-fib-55 lg:pb-fib-55">
      <DrawRule />
      <div className="flex items-start gap-fib-13 pt-fib-34">
        <span
          aria-hidden
          className={`ease-fade flex h-11 w-11 flex-none items-center justify-center rounded-xl border ${
            active
              ? "border-signal bg-signal-soft text-signal-text"
              : "border-rule-strong bg-paper-2/70 text-ink-3"
          }`}
        >
          <Icon className="h-5 w-5" strokeWidth={1.5} />
        </span>
        <div className="min-w-0">
          <span aria-hidden className="t-data block text-signal-text">
            {String(index + 1).padStart(2, "0")}
          </span>
          <Words as="h2" id={titleId} className="t-title mt-fib-5" text={section.title} />
        </div>
      </div>
      <Rise className="mt-fib-21 max-w-[34rem] space-y-fib-13 sm:ms-fib-55" delay={0.1}>
        {toBlocks(section.content).map((block, i) =>
          block.kind === "list" ? (
            <ul key={i} className="space-y-fib-8">
              {block.items.map((item, j) => (
                <li key={j} className={`relative ps-fib-21 ${bodyText}`}>
                  <span
                    aria-hidden
                    className="absolute start-1 top-[0.75em] h-1.5 w-1.5 rounded-full bg-signal"
                  />
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <Line key={i} text={block.text} rtl={rtl} />
          ),
        )}
      </Rise>
    </section>
  );
}

export default function LegalDocument({
  title,
  intro,
  updated,
  image,
  imageWidth = 1400,
  imageHeight = 781,
  imagePosition,
  sections,
  ids,
  navLabel,
  children,
}: LegalDocumentProps) {
  const { isAr } = useLang();
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const onActive = useCallback((i: number) => setActive(i), []);

  // How much of the document has been read: 0 when its first line reaches
  // the reading band, 1 when its last line does. It follows the scroll, so it
  // is kept under reduced motion (only the smoothing is dropped).
  const columnRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: columnRef, offset: ["start 0.6", "end 0.6"] });
  const smooth = useSpring(scrollYProgress, SPRING_SCROLL);
  const read = reduce ? scrollYProgress : smooth;

  return (
    <>
      <PageHero
        size="compact"
        title={title}
        lead={intro}
        image={image}
        imageWidth={imageWidth}
        imageHeight={imageHeight}
        imagePosition={imagePosition}
        above={updated}
      />

      <PageSheet>
        <section className="pb-[var(--section-gap)] pt-[calc(var(--section-gap)*0.618)]">
          <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
            {/* CONTENTS: above the text on narrow screens, pinned beside it
                on wide ones. */}
            <nav aria-label={navLabel} className="mb-fib-55 lg:col-span-5 lg:mb-0">
              <div className="lg:sticky lg:top-28">
                <span aria-hidden className="mb-fib-21 hidden h-px bg-rule lg:block">
                  <motion.span
                    className="block h-px origin-left bg-signal rtl:origin-right"
                    style={{ scaleX: read }}
                  />
                </span>
                <ol className="relative border-s border-rule">
                  {sections.map((section, i) => {
                    const current = i === active;
                    return (
                      <li key={ids[i]} className="relative">
                        <span
                          aria-hidden
                          className={`ease-move absolute inset-y-2 -start-px w-0.5 origin-top bg-signal [--ease-ms:350ms] ${
                            current ? "scale-y-100" : "scale-y-0"
                          }`}
                        />
                        <a
                          href={`#${ids[i]}`}
                          aria-current={current ? "location" : undefined}
                          className={`focus-ring group flex min-h-11 items-center gap-fib-13 ps-fib-21 text-base font-medium ${
                            current ? "text-ink" : "text-ink-2 hover:text-ink"
                          }`}
                        >
                          <span
                            aria-hidden
                            className={`t-data flex-none ${current ? "text-signal-text" : "text-ink-3"}`}
                          >
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="link-draw">{section.title}</span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </nav>

            {/* THE TEXT */}
            <div ref={columnRef} className="lg:col-span-8">
              {sections.map((section, i) => (
                <Clause
                  key={ids[i]}
                  id={ids[i]}
                  index={i}
                  section={section}
                  active={i === active}
                  onActive={onActive}
                  rtl={isAr}
                />
              ))}
              {children ? (
                <>
                  <DrawRule tone="signal" />
                  <Rise className="flex flex-wrap gap-fib-13 pt-fib-34 sm:ms-fib-55">{children}</Rise>
                </>
              ) : null}
            </div>
          </div>
        </section>
      </PageSheet>
    </>
  );
}
