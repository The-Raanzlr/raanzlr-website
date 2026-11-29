import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Link } from "../LocalizedLink";
import MarketFlag from "./MarketFlag";
import { Pill } from "./IndustryParts";
import PictureStage from "./PictureStage";
import RevealImage from "./RevealImage";
import { EASE_OUT } from "../../lib/motion";

/**
 * MarketAtlas: the markets as a browsable index beside one pinned stage.
 *
 * On wide screens (64rem and up) a dark picture stage sticks to the middle
 * of the screen while the list of markets scrolls past it. The stage shows
 * the market being read: its picture wipes in over the last one, a frame
 * closes around it, and the flag and name settle on top. "Being read" is the
 * row crossing the centre of the screen, or the row under the pointer or
 * keyboard focus, which takes over while it is there. The other rows dim.
 *
 * Below 64rem nothing pins: each row carries its own picture with the flag
 * on it, so the list is still picture-led. The pin is plain CSS, so the
 * prerendered page shows the full list with every word in it.
 *
 * Each row is one link to the market's page. Flags are never mirrored.
 *
 * Props
 * - items    the markets (see MarketAtlasItem)
 * - cta      text of the "view details" line on each row
 * - flagAlt  (name) => alt text for a market's flag
 */
export interface MarketAtlasItem {
  /** ISO code for the flag, for example "SA" */
  code: string;
  slug: string;
  /** picture for the stage and the narrow-screen row */
  picture: string;
  /** intrinsic size of that picture */
  pictureWidth: number;
  pictureHeight: number;
  name: string;
  region: string;
  sub: string;
  desc: string;
  highlights: readonly string[];
}

export interface MarketAtlasProps {
  items: readonly MarketAtlasItem[];
  cta: string;
  flagAlt: (name: string) => string;
}

const two = (n: number) => String(n).padStart(2, "0");

const arrow =
  "ease-move h-4 w-4 text-signal-text [--ease-ms:300ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5";

/** One corner of the frame that closes around the stage. */
function Corner({ className, delay, reduce }: { className: string; delay: number; reduce: boolean }) {
  return (
    <motion.span
      className={`absolute h-7 w-7 border-signal ${className}`}
      initial={reduce ? false : { opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: EASE_OUT, delay }}
    />
  );
}

/** What the stage lays over the picture for the market being read. */
function StageMark({ item, index, total }: { item: MarketAtlasItem; index: number; total: number }) {
  const reduce = useReducedMotion() ?? false;
  const enter = (delay: number) => ({
    initial: reduce ? (false as const) : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: EASE_OUT, delay },
  });
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-canvas via-canvas/70 to-transparent" />
      <Corner className="start-5 top-5 origin-top-left border-s border-t rtl:origin-top-right" delay={0.05} reduce={reduce} />
      <Corner className="end-5 top-5 origin-top-right border-e border-t rtl:origin-top-left" delay={0.12} reduce={reduce} />
      <Corner className="bottom-5 start-5 origin-bottom-left border-b border-s rtl:origin-bottom-right" delay={0.19} reduce={reduce} />
      <Corner className="bottom-5 end-5 origin-bottom-right border-b border-e rtl:origin-bottom-left" delay={0.26} reduce={reduce} />

      <motion.span dir="ltr" className="t-data absolute end-10 top-9 text-ink-2" {...enter(0.2)}>
        <span className="text-signal-text">{two(index + 1)}</span>
        {` / ${two(total)}`}
      </motion.span>

      <div className="absolute inset-x-10 bottom-10">
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.86 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.15 }}
          className="origin-bottom-left rtl:origin-bottom-right"
        >
          <MarketFlag
            code={item.code}
            alt=""
            className="h-14 w-[5.25rem] rounded-md border border-rule-strong object-cover"
          />
        </motion.div>
        <motion.p className="t-title mt-fib-21 text-3xl leading-[1.128]" {...enter(0.24)}>
          {item.name}
        </motion.p>
        {/* the line under the name draws from the reading-start edge */}
        <motion.span
          className="mt-fib-13 block h-px origin-left bg-signal rtl:origin-right"
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.3 }}
        />
        <motion.p className="mt-fib-13 flex items-center gap-fib-8 text-base text-ink-2" {...enter(0.36)}>
          <MapPin aria-hidden className="h-4 w-4 flex-none text-signal-text" />
          {item.sub}
        </motion.p>
      </div>
    </div>
  );
}

function Row({
  item,
  index,
  active,
  onCentre,
  onPoint,
  cta,
  flagAlt,
}: {
  item: MarketAtlasItem;
  index: number;
  active: boolean;
  onCentre: (i: number) => void;
  onPoint: (i: number | null) => void;
  cta: string;
  flagAlt: (name: string) => string;
}) {
  const ref = useRef<HTMLLIElement>(null);
  // A thin band across the middle of the screen: whichever row crosses it is
  // the one the stage shows.
  const centred = useInView(ref, { margin: "-48% 0px -48% 0px" });
  useEffect(() => {
    if (centred) onCentre(index);
  }, [centred, index, onCentre]);

  return (
    <li
      ref={ref}
      className={`ease-fade relative border-t border-rule lg:focus-within:opacity-100 ${
        active ? "lg:opacity-100" : "lg:opacity-45"
      }`}
    >
      {/* the rule above the row being read lights up */}
      <span
        aria-hidden
        className={`ease-move absolute inset-x-0 -top-px hidden h-px origin-left bg-signal lg:block rtl:origin-right ${
          active ? "scale-x-100" : "scale-x-0"
        }`}
      />
      <Link
        to={`/markets/${item.slug}`}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") onPoint(index);
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) onPoint(index);
        }}
        onBlur={() => onPoint(null)}
        className="group block rounded-2xl py-fib-34 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal lg:py-fib-34"
      >
        <RevealImage
          src={item.picture}
          width={item.pictureWidth}
          height={item.pictureHeight}
          dark
          className="mb-fib-21 aspect-[1.618/1] w-full lg:hidden"
          imgClassName="ease-move [--ease-ms:700ms] group-hover:scale-105"
        >
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-canvas/85 to-transparent" />
          <MarketFlag
            code={item.code}
            alt=""
            className="absolute bottom-4 start-4 h-9 w-[3.375rem] rounded-[5px] border border-rule-strong object-cover"
          />
        </RevealImage>

        <div className="lg:grid lg:grid-cols-8 lg:gap-x-fib-34">
          <div className="lg:col-span-3">
            <div className="flex flex-wrap items-center gap-fib-13">
              <MarketFlag
                code={item.code}
                alt={flagAlt(item.name)}
                className="hidden h-7 w-[2.625rem] flex-none rounded-[5px] border border-rule-strong object-cover lg:block"
              />
              <Pill>{item.region}</Pill>
            </div>
            <h2 className="t-title mt-fib-13 lg:text-[1.825rem]">{item.name}</h2>
            <p className="mt-fib-8 flex items-center gap-fib-8 text-base text-ink-3">
              <MapPin aria-hidden className="h-4 w-4 flex-none text-signal-text" />
              {item.sub}
            </p>
          </div>
          <div className="mt-fib-13 lg:col-span-5 lg:mt-0">
            <p className="t-body">{item.desc}</p>
            <ul className="mt-fib-13 space-y-fib-8">
              {item.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-fib-13 text-base font-medium leading-snug text-ink">
                  <span aria-hidden className="mt-[0.5em] h-1.5 w-1.5 flex-none rounded-full bg-signal" />
                  {h}
                </li>
              ))}
            </ul>
            <span className="mt-fib-13 inline-flex min-h-11 items-center gap-fib-8 text-sm font-semibold text-ink-2 group-hover:text-ink">
              {cta}
              <ArrowUpRight className={arrow} aria-hidden />
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}

export default function MarketAtlas({ items, cta, flagAlt }: MarketAtlasProps) {
  const [centred, setCentred] = useState(0);
  const [pointed, setPointed] = useState<number | null>(null);
  const onCentre = useCallback((i: number) => setCentred(i), []);
  const onPoint = useCallback((i: number | null) => setPointed(i), []);

  const active = Math.max(0, Math.min(pointed ?? centred, items.length - 1));
  const current = items[active];

  return (
    <div className="lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
      {/* The pin: a full-screen-tall column that sticks, with the stage
          centred in it, so the stage sits mid-screen at any viewport. */}
      <div aria-hidden className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-0 flex h-[100svh] items-center pt-fib-34">
          <PictureStage
            pictures={items.map((m) => m.picture)}
            active={active}
            total={0}
            className="aspect-[1/1.272] max-h-[76.4svh] w-full"
          >
            {current ? <StageMark item={current} index={active} total={items.length} /> : null}
          </PictureStage>
        </div>
      </div>

      <ul
        className="border-b border-rule lg:col-span-8 lg:border-b-0 lg:py-[23.6svh]"
        onPointerLeave={() => setPointed(null)}
      >
        {items.map((item, i) => (
          <Row
            key={item.slug}
            item={item}
            index={i}
            active={i === active}
            onCentre={onCentre}
            onPoint={onPoint}
            cta={cta}
            flagAlt={flagAlt}
          />
        ))}
      </ul>
    </div>
  );
}
