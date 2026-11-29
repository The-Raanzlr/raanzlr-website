import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "../LocalizedLink";
import { useLang } from "../../contexts/LanguageContext";
import Schematic from "../home/Schematic";
import RevealImage, { type RevealImageProps } from "./RevealImage";
import Rise from "./Rise";
import { SERVICE_SCHEMATICS } from "./serviceSchematics";

/**
 * ServiceCard: one service as a picture-led link, the same card the home
 * page's services gallery uses. The picture wipes in and drifts with the
 * scroll. Hovering (mouse) or focusing (keyboard) dims the picture and draws
 * that service as a schematic over it: what goes in, what Raanzlr builds,
 * what it connects to. The whole card is one link.
 *
 * Props
 * - slug            service key, for example "ai-chatbots". Picks the
 *                   schematic and, unless `to` is given, the link target
 * - title           service title (rendered as an <h3>)
 * - desc            short description
 * - image           picture src
 * - cta             text of the "view details" line
 * - to              link target (default `/services/${slug}`)
 * - flag            optional node shown above the title, usually a <Flag>
 * - layout          "column" (default: picture above the words) or "row"
 *                   (picture beside the words from 64rem up)
 * - frameClassName  classes that size the picture frame
 *                   (default "aspect-[1.618/1] w-full")
 * - from            edge the picture wipes in from (see RevealImage)
 * - delay           seconds to wait before the card reveals
 * - className       classes for the link: a column span, or a surface
 *                   (background, border, padding) when the card should
 *                   read as a panel
 */
export interface ServiceCardProps {
  slug: string;
  title: string;
  desc: string;
  image: string;
  cta: string;
  to?: string;
  flag?: React.ReactNode;
  layout?: "column" | "row";
  frameClassName?: string;
  from?: RevealImageProps["from"];
  delay?: number;
  className?: string;
}

const arrow =
  "ease-move h-4 w-4 text-signal-text [--ease-ms:300ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5";

export default function ServiceCard({
  slug,
  title,
  desc,
  image,
  cta,
  to,
  flag,
  layout = "column",
  frameClassName = "aspect-[1.618/1] w-full",
  from = "bottom",
  delay = 0,
  className = "",
}: ServiceCardProps) {
  const { isAr } = useLang();
  const [hovered, setHovered] = useState(false);
  const spec = SERVICE_SCHEMATICS[slug];
  const row = layout === "row";

  return (
    <Link
      to={to ?? `/services/${slug}`}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) setHovered(true);
      }}
      onBlur={() => setHovered(false)}
      className={`group relative block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal ${
        row ? "lg:grid lg:grid-cols-13 lg:items-center lg:gap-x-fib-34" : ""
      } ${className}`}
    >
      <RevealImage
        src={image}
        dark
        from={from}
        delay={delay}
        className={`${frameClassName} ${row ? "lg:col-span-8" : ""}`}
        imgClassName="ease-move [--ease-ms:700ms] group-hover:scale-105 group-hover:opacity-25 group-focus-visible:scale-105 group-focus-visible:opacity-25"
      >
        {/* how it works, drawn over the dimmed picture */}
        {hovered && spec ? (
          <div className="absolute inset-0 flex items-center justify-center p-fib-21">
            <Schematic spec={spec} flip={isAr} className="h-full max-h-[15rem] w-full" />
          </div>
        ) : null}
      </RevealImage>
      <Rise delay={delay + 0.1} className={row ? "pb-fib-8 pt-fib-21 lg:col-span-5 lg:py-0" : "pt-fib-21"}>
        {flag ? <div className="mb-fib-13">{flag}</div> : null}
        <h3 className={`t-title ${row ? "lg:text-3xl" : ""}`}>{title}</h3>
        <p className={`t-body max-w-[34rem] ${row ? "mt-fib-13 lg:text-lg" : "mt-fib-8"}`}>{desc}</p>
        <span className="mt-fib-13 inline-flex min-h-11 items-center gap-fib-8 text-sm font-semibold text-ink-2 group-hover:text-ink">
          {cta}
          <ArrowUpRight className={arrow} aria-hidden />
        </span>
      </Rise>
    </Link>
  );
}
