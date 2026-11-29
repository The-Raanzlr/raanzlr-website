import React from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "../LocalizedLink";
import { useLang } from "../../contexts/LanguageContext";
import { toIsoDateTime } from "../../lib/date";
import RevealImage, { type RevealImageProps } from "./RevealImage";
import Rise from "./Rise";

/**
 * InsightCard: one article as a picture-led link, for the Insights archive
 * and the "read next" row of an article. The whole card is one link.
 *
 * The picture wipes in and drifts with the scroll (RevealImage). Hovering or
 * focusing the card pushes the picture in a little, draws a signal line
 * along its foot, brings the arrow up into its corner and draws the
 * underline of the title.
 *
 * Also exported from this file, because every insights surface needs them:
 * - InsightTag           the article's topic as a pill. It keeps the tag's
 *                        own capitals (a tag such as "AI Strategy" must not
 *                        be re-cased, which is why this is not a Flag)
 * - formatInsightDate()  the article date in the reader's language, always
 *                        in the Gregorian calendar with Latin digits
 * - readTimeLabel()      "9 min read" in the reader's language
 *
 * Props
 * - to              link target, for example `/insights/${post.slug}`
 * - title           article title
 * - excerpt         optional excerpt; clamped to three lines on a card
 * - tag             topic, shown on the picture
 * - image           cover picture src
 * - date            the article's date string, as stored
 * - readTime        minutes
 * - cta             text of the "read" line; omit to leave the line out
 * - layout          "column" (default: picture above the words) or "row"
 *                   (picture beside the words from 64rem up)
 * - as              heading level of the title: "h3" (default) or "h2"
 * - frameClassName  classes that size the picture frame
 *                   (default "aspect-[1.618/1] w-full")
 * - from            edge the picture wipes in from (see RevealImage)
 * - delay           seconds to wait before the card reveals
 * - className       classes for the link: a column span, or a surface
 */
export interface InsightCardProps {
  to: string;
  title: string;
  excerpt?: string;
  tag?: string;
  image: string;
  date: string;
  readTime: number;
  cta?: string;
  layout?: "column" | "row";
  as?: "h2" | "h3";
  frameClassName?: string;
  from?: RevealImageProps["from"];
  delay?: number;
  className?: string;
}

const DATE_OPTIONS = { year: "numeric", month: "long", day: "numeric" } as const;
// `ca-gregory` pins the calendar (a bare Saudi locale would print Hijri
// dates) and `nu-latn` the digits, so the server and every browser agree.
const DATE_LOCALE = { en: "en-US", ar: "ar-u-ca-gregory-nu-latn" } as const;

/** The article date in the reader's language: Gregorian, Latin digits. */
export function formatInsightDate(value: string, isAr: boolean): string {
  const raw = (value ?? "").trim();
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw);
  const parsed = new Date(dateOnly ? `${raw}T00:00:00Z` : raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return new Intl.DateTimeFormat(isAr ? DATE_LOCALE.ar : DATE_LOCALE.en, {
    ...DATE_OPTIONS,
    // A date with no time is that calendar day everywhere.
    ...(dateOnly ? { timeZone: "UTC" } : {}),
  }).format(parsed);
}

/** "9 min read", in the reader's language. */
export const readTimeLabel = (minutes: number, isAr: boolean) =>
  `${minutes} ${isAr ? "دقائق قراءة" : "min read"}`;

export interface InsightTagProps {
  children: React.ReactNode;
  /** "plate" (default) sits on a picture; "signal" is the lit pill for a dark stage. */
  tone?: "plate" | "signal";
  className?: string;
}

export function InsightTag({ children, tone = "plate", className = "" }: InsightTagProps) {
  const lit = tone === "signal";
  return (
    <span
      className={`inline-flex min-h-7 items-center gap-fib-8 rounded-full border px-fib-13 text-xs font-medium leading-none ${
        lit
          ? "border-signal/50 bg-signal-soft text-signal-text"
          : "border-rule-strong bg-canvas/75 text-ink"
      } ${className}`}
    >
      {lit ? <span aria-hidden className="h-1.5 w-1.5 flex-none rounded-full bg-signal" /> : null}
      {children}
    </span>
  );
}

const arrow =
  "ease-move h-4 w-4 text-signal-text [--ease-ms:300ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5";

export default function InsightCard({
  to,
  title,
  excerpt,
  tag,
  image,
  date,
  readTime,
  cta,
  layout = "column",
  as: Heading = "h3",
  frameClassName = "aspect-[1.618/1] w-full",
  from = "bottom",
  delay = 0,
  className = "",
}: InsightCardProps) {
  const { isAr } = useLang();
  const row = layout === "row";

  return (
    <Link
      to={to}
      className={`group relative block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal ${
        row ? "lg:grid lg:grid-cols-13 lg:items-center lg:gap-x-fib-34" : ""
      } ${className}`}
    >
      {/* A post saved without a cover is set as words alone. */}
      {image ? (
        <RevealImage
          src={image}
          dark
          from={from}
          delay={delay}
          className={`${frameClassName} ${row ? "lg:col-span-8" : ""}`}
          imgClassName="ease-move [--ease-ms:900ms] group-hover:scale-[1.06] group-focus-visible:scale-[1.06]"
        >
          {/* The frame is a dark island, so what is laid over the picture
              reads the dark tokens in both themes. */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-canvas/60 to-transparent" />
            {tag ? <InsightTag className="absolute start-3 top-3">{tag}</InsightTag> : null}
            <span
              aria-hidden
              className="ease-move absolute bottom-3 end-3 flex h-11 w-11 translate-y-3 items-center justify-center rounded-full bg-signal text-signal-ink opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
            >
              <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
            </span>
            <span
              aria-hidden
              className="ease-move absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-signal [--ease-ms:700ms] group-hover:scale-x-100 group-focus-visible:scale-x-100 rtl:origin-right"
            />
          </div>
        </RevealImage>
      ) : null}

      <Rise
        delay={delay + 0.1}
        className={row ? "pb-fib-8 pt-fib-21 lg:col-span-5 lg:py-0" : image ? "pt-fib-21" : ""}
      >
        <Heading className={`t-title ${row ? "lg:text-3xl" : ""}`}>
          <span className="link-draw group-hover:[background-size:100%_1px] group-focus-visible:[background-size:100%_1px]">
            {title}
          </span>
        </Heading>
        {excerpt ? (
          <p className={`t-body line-clamp-3 max-w-[34rem] ${row ? "mt-fib-13 lg:text-lg" : "mt-fib-8"}`}>
            {excerpt}
          </p>
        ) : null}
        <p className="mt-fib-13 flex flex-wrap items-center gap-x-fib-8 gap-y-fib-5 text-sm text-ink-3">
          {/* A timestamp is shown in the reader's own time zone, which can be
              a day away from the build server's: keep the server text rather
              than fail hydration over it. */}
          <time dateTime={toIsoDateTime(date)} suppressHydrationWarning>
            {formatInsightDate(date, isAr)}
          </time>
          <span aria-hidden className="h-1 w-1 flex-none rounded-full bg-rule-strong" />
          <span>{readTimeLabel(readTime, isAr)}</span>
        </p>
        {cta ? (
          <span className="mt-fib-8 inline-flex min-h-11 items-center gap-fib-8 text-sm font-semibold text-ink-2 group-hover:text-ink">
            {cta}
            <ArrowUpRight className={arrow} aria-hidden />
          </span>
        ) : null}
      </Rise>
    </Link>
  );
}
