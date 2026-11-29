import React from "react";
import Words from "../motion/Words";
import SignalField from "../home/SignalField";
import Rise from "./Rise";

/**
 * ClosingBand: the last section of a page, taken from the home page's close.
 * A heading set large, one lead line and the action buttons, then the live
 * signal field across the full width: many lines come together into one,
 * run through the logo and leave as a single result.
 *
 * It is a dark stage in both themes (class `dark` on its root, the logo's own
 * ground colour behind it), so the buttons inside it should be the standard
 * `MagneticButton`s, which read the dark tokens automatically.
 *
 * Place it as the last child of `PageSheet`:
 *
 *   <ClosingBand title={t.services.customEngagementTitle} text={t.services.customEngagementDesc}>
 *     <MagneticButton to="/contact" ctaLocation="services_hub_cta">...</MagneticButton>
 *   </ClosingBand>
 *
 * Props
 * - title     heading text (plain string, rendered as an <h2> in `.t-display`)
 * - text      optional lead under the heading; a string or inline nodes
 * - children  the action buttons
 * - id        id for the section (default "start"), so it can be linked to
 */
export interface ClosingBandProps {
  title: string;
  text?: React.ReactNode;
  children?: React.ReactNode;
  id?: string;
}

export default function ClosingBand({ title, text, children, id = "start" }: ClosingBandProps) {
  return (
    <section
      id={id}
      className="dark relative scroll-mt-fib-89 overflow-clip text-ink"
      style={{ backgroundColor: "var(--logo-ground)" }}
    >
      <div className="shell relative z-10 pt-[var(--section-gap)]">
        <div className="lg:grid lg:grid-cols-13 lg:items-end lg:gap-x-fib-34">
          <div className="lg:col-span-8">
            <Words as="h2" className="t-display" text={title} />
            {text ? (
              <Rise as="p" className="t-lead mt-fib-21 max-w-[34rem]" delay={0.2}>
                {text}
              </Rise>
            ) : null}
          </div>
          {children ? (
            <Rise className="mt-fib-34 flex flex-wrap gap-fib-13 lg:col-span-5 lg:mt-0 lg:justify-end" delay={0.3}>
              {children}
            </Rise>
          ) : null}
        </div>
      </div>
      {/* The picture gets the full width under the words, so the lines have
          room to come together before they reach the logo. */}
      <SignalField
        className="relative mt-fib-21 h-[15rem] w-full sm:h-[19rem] lg:mt-fib-8 lg:h-[24rem]"
        nodeClassName="left-[40%] top-1/2 w-[52%] -translate-y-1/2 sm:left-[46%] sm:w-[44%] lg:left-[52%] lg:w-[clamp(20rem,33vw,30rem)]"
      />
    </section>
  );
}
