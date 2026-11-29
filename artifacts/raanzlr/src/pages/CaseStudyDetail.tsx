import React from "react";
import { useParams } from "react-router-dom";
import { Navigate } from "../components/LocalizedLink";
import { useLang } from "../contexts/LanguageContext";
import MagneticButton from "../components/MagneticButton";
import SEO from "../components/SEO";
import Words from "../components/motion/Words";
import ScrubText from "../components/home/ScrubText";
import PageHero from "../components/site/PageHero";
import PageSheet from "../components/site/PageSheet";
import SectionHead from "../components/site/SectionHead";
import RevealImage from "../components/site/RevealImage";
import SchematicPicture from "../components/site/SchematicPicture";
import ClosingBand from "../components/site/ClosingBand";
import Drift from "../components/site/Drift";
import Rise from "../components/site/Rise";
import ScenarioCard from "../components/site/ScenarioCard";
import { BackLink, Pill } from "../components/site/IndustryParts";
import { scenarioArt } from "../components/site/ScenarioArt";
import { toIsoDateTime } from "../lib/date";
import { CASES } from "../data/cases";

/**
 * Solution scenario page (the route is still /case-studies/:slug).
 *
 * A scenario is an illustration, not a delivered client project. The page
 * says so before anything else: the hero's lead is the note that the figures
 * are projected, and the figures sit directly under it, captioned "Projected
 * Outcomes". Keep the note and the caption wherever the figures appear.
 *
 * Section by section:
 *   hero       the sector picture, the title, the note, the projected figures
 *   challenge  the situation, filling in as it is read
 *   solution   the system the scenario describes, drawn as a schematic over
 *              its picture, beside the description
 *   more       two other scenarios
 *   close      the closing band
 */
export default function CaseStudyDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { t, isAr } = useLang();

  const study = CASES.find((c) => c.slug === slug);
  if (!study) return <Navigate to="/case-studies" replace />;

  const others = CASES.filter((c) => c.slug !== slug).slice(0, 2);
  const art = scenarioArt(study.slug);
  const figuresLabel = isAr ? "النتائج المتوقعة" : "Projected Outcomes";
  const industry = isAr ? study.industry.ar : study.industry.en;

  return (
    <div data-testid="case-study-detail-page" className="relative isolate bg-canvas text-ink">
      <SEO
        title={`${study.title.en} | Raanzlr`}
        titleAr={`${study.title.ar} | Raanzlr`}
        description={study.desc.en}
        descriptionAr={study.desc.ar}
        path={`/case-studies/${study.slug}`}
        type="article"
        pageType="Article"
        article={{
          publishedTime: toIsoDateTime(study.date),
          author: "Raanzlr",
          section: study.industry?.en || "Technology",
          tags: study.tag ? [study.tag.en] : [],
        }}
      />

      <PageHero
        title={isAr ? study.title.ar : study.title.en}
        /* These figures are modelled for an illustrative scenario, not
           measured on a delivered project. Saying so on the page is the
           difference between an honest example and implied proof. */
        lead={
          isAr
            ? "هذه أرقام تقديرية لسيناريو توضيحي، وليست نتائج مقاسة من مشروع منفَّذ لعميل."
            : "These are projected figures for an illustrative scenario, not measured results from a delivered client project."
        }
        image={art.scene}
        imageWidth={art.sceneWidth}
        imageHeight={art.sceneHeight}
        above={
          <>
            <BackLink to="/case-studies">{isAr ? "العودة إلى دراسات الحالة" : "Back to Case Studies"}</BackLink>
            <Pill tone="signal">{isAr ? study.tag.ar : study.tag.en}</Pill>
            <Pill>{industry}</Pill>
          </>
        }
        foot={
          <div className="border-t border-rule pt-fib-21">
            <h2 className="text-base font-semibold text-ink-2">{figuresLabel}</h2>
            <dl className="mt-fib-13 grid max-w-[55rem] grid-cols-3 gap-x-fib-21 sm:gap-x-fib-34">
              {study.metrics.map((m, i) => (
                <div key={i} className="flex flex-col-reverse justify-end">
                  <dt className="mt-fib-8 text-sm leading-snug text-ink-2 sm:text-base">
                    {isAr ? m.label.ar : m.label.en}
                  </dt>
                  <dd className="font-display text-[length:clamp(1.75rem,1.1rem_+_2.4vw,3rem)] font-bold leading-none text-signal-text">
                    <span dir="ltr" className="inline-block">
                      {m.value}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        }
      />

      <PageSheet>
        {/* CHALLENGE: the situation fills in as it is read. */}
        <section className="pb-[var(--section-gap)] pt-[calc(var(--section-gap)*0.618)]">
          <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
            <Words as="h2" className="t-section lg:col-span-5" text={isAr ? "التحدي" : "The Challenge"} />
            <ScrubText
              className="t-statement mt-fib-34 lg:col-span-8 lg:mt-fib-5"
              text={isAr ? study.challenge.ar : study.challenge.en}
            />
          </div>
        </section>

        {/* SOLUTION: the system drawn over its picture, beside the description. */}
        <section className="section-pad border-t border-rule bg-paper-2/50">
          <div className="shell lg:grid lg:grid-cols-13 lg:items-center lg:gap-x-fib-34">
            {art.spec ? (
              <SchematicPicture
                src={art.system}
                spec={art.spec}
                flip={isAr}
                from="start"
                className="aspect-[1.272/1] w-full lg:col-span-8"
              />
            ) : (
              <RevealImage src={art.system} from="start" className="aspect-[1.272/1] w-full lg:col-span-8" />
            )}
            <div className="mt-fib-34 lg:col-span-5 lg:col-start-9 lg:mt-0">
              <Words as="h2" className="t-section" text={isAr ? "الحل" : "The Solution"} />
              <Rise as="p" className="t-body mt-fib-21 text-lg text-ink" delay={0.1}>
                {isAr ? study.solution.ar : study.solution.en}
              </Rise>
              <Rise delay={0.2}>
                <dl className="mt-fib-34 border-t border-rule">
                  <div className="flex items-baseline justify-between gap-fib-21 border-b border-rule py-fib-13">
                    <dt className="t-body">{isAr ? "القطاع" : "Industry"}</dt>
                    <dd className="text-end text-lg font-semibold text-ink">{industry}</dd>
                  </div>
                </dl>
              </Rise>
            </div>
          </div>
        </section>

        {/* MORE SCENARIOS */}
        {others.length > 0 && (
          <section className="section-pad border-t border-rule">
            <div className="shell">
              <SectionHead
                title={isAr ? "دراسات أخرى" : "More Case Studies"}
                link={{ to: "/case-studies", label: isAr ? "كل الدراسات" : "All case studies" }}
              />
              <div className="mt-fib-55 grid gap-x-fib-34 gap-y-fib-55 md:grid-cols-2 lg:mt-fib-55">
                {others.map((c, i) => (
                  <Drift key={c.slug} distance={i === 1 ? 36 : 0}>
                    <ScenarioCard
                      slug={c.slug}
                      heading="h3"
                      title={isAr ? c.title.ar : c.title.en}
                      tag={isAr ? c.tag.ar : c.tag.en}
                      figures={c.metrics.map((m) => ({ value: m.value, label: isAr ? m.label.ar : m.label.en }))}
                      figuresLabel={figuresLabel}
                      cta={t.cta.viewDetails}
                      from={i === 1 ? "end" : "start"}
                      delay={i * 0.08}
                    />
                  </Drift>
                ))}
              </div>
            </div>
          </section>
        )}

        <ClosingBand title={isAr ? "هل يواجه مشروعك تحديات مشابهة؟" : "Facing similar challenges in your business?"}>
          <MagneticButton to="/contact">{isAr ? "تحدث مع فريقنا" : "Talk to Our Team"}</MagneticButton>
        </ClosingBand>
      </PageSheet>
    </div>
  );
}
