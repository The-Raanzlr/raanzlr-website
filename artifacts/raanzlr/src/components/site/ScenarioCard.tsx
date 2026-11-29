import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "../LocalizedLink";
import { useLang } from "../../contexts/LanguageContext";
import Schematic from "../home/Schematic";
import DrawRule from "./DrawRule";
import { Pill } from "./IndustryParts";
import RevealImage, { type RevealImageProps } from "./RevealImage";
import Rise from "./Rise";
import { scenarioArt } from "./ScenarioArt";

/**
 * ScenarioCard: one solution scenario as a picture-led link, a sibling of
 * ServiceCard. The picture wipes in and drifts with the scroll. Hovering
 * (mouse) or focusing (keyboard) dims the picture and draws the system the
 * scenario describes as a schematic over it. The whole card is one link.
 *
 * A scenario is an illustration, not a delivered client project, so its
 * figures are always shown under the caption passed as `figuresLabel`
 * ("Projected Outcomes"); never drop that caption.
 *
 * Props
 * - slug            scenario slug; picks the pictures, the schematic and the
 *                   link target (`/case-studies/${slug}`)
 * - title           scenario title
 * - desc            optional short description
 * - tag             the kind of system, shown as a lit pill
 * - industry        optional sector, shown as a quiet pill
 * - figures         the projected figures: { value, label }
 * - figuresLabel    caption above the figures
 * - cta             text of the "view details" line
 * - heading         heading level of the title: "h2" (default) or "h3"
 * - frameClassName  classes that size the picture frame
 *                   (default "aspect-[1.618/1] w-full")
 * - from            edge the picture wipes in from (see RevealImage)
 * - delay           seconds to wait before the card reveals
 * - className       classes for the link, for example a column span
 */
export interface ScenarioCardProps {
  slug: string;
  title: string;
  desc?: string;
  tag: string;
  industry?: string;
  figures: ReadonlyArray<{ value: string; label: string }>;
  figuresLabel: string;
  cta: string;
  heading?: "h2" | "h3";
  frameClassName?: string;
  from?: RevealImageProps["from"];
  delay?: number;
  className?: string;
}

const arrow =
  "ease-move h-4 w-4 text-signal-text [--ease-ms:300ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5";

export default function ScenarioCard({
  slug,
  title,
  desc,
  tag,
  industry,
  figures,
  figuresLabel,
  cta,
  heading: Heading = "h2",
  frameClassName = "aspect-[1.618/1] w-full",
  from = "bottom",
  delay = 0,
  className = "",
}: ScenarioCardProps) {
  const { isAr } = useLang();
  const [hovered, setHovered] = useState(false);
  const art = scenarioArt(slug);

  return (
    <Link
      to={`/case-studies/${slug}`}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) setHovered(true);
      }}
      onBlur={() => setHovered(false)}
      className={`group relative block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal ${className}`}
    >
      <RevealImage
        src={art.scene}
        width={art.sceneWidth}
        height={art.sceneHeight}
        dark
        from={from}
        delay={delay}
        className={frameClassName}
        imgClassName="ease-move [--ease-ms:700ms] group-hover:scale-105 group-hover:opacity-25 group-focus-visible:scale-105 group-focus-visible:opacity-25"
      >
        {/* the system the scenario describes, drawn over the dimmed picture */}
        {hovered && art.spec ? (
          <div className="absolute inset-0 flex items-center justify-center p-fib-21">
            <Schematic spec={art.spec} flip={isAr} className="h-full max-h-[15rem] w-full" />
          </div>
        ) : null}
      </RevealImage>

      <Rise delay={delay + 0.1} className="pt-fib-21">
        <div className="mb-fib-13 flex flex-wrap gap-fib-8">
          <Pill tone="signal">{tag}</Pill>
          {industry ? <Pill>{industry}</Pill> : null}
        </div>
        <Heading className="t-title">{title}</Heading>
        {desc ? <p className="t-body mt-fib-8 max-w-[34rem]">{desc}</p> : null}

        <DrawRule className="mt-fib-21" delay={delay + 0.2} />
        <p className="pt-fib-13 text-xs font-medium text-ink-3">{figuresLabel}</p>
        <dl className="mt-fib-8 grid grid-cols-3 gap-x-fib-21">
          {figures.map((f, i) => (
            <div key={i} className="flex flex-col-reverse justify-end">
              <dt className="mt-fib-5 text-xs leading-snug text-ink-2">{f.label}</dt>
              <dd className="font-display text-2xl font-bold leading-none text-signal-text">
                <span dir="ltr" className="inline-block">
                  {f.value}
                </span>
              </dd>
            </div>
          ))}
        </dl>

        <span className="mt-fib-13 inline-flex min-h-11 items-center gap-fib-8 text-sm font-semibold text-ink-2 group-hover:text-ink">
          {cta}
          <ArrowUpRight className={arrow} aria-hidden />
        </span>
      </Rise>
    </Link>
  );
}
