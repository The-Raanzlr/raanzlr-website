import React, { useMemo } from "react";
import {
  ArrowDown,
  ClipboardList,
  CodeXml,
  FileText,
  FlaskConical,
  Gauge,
  Headphones,
  MapPin,
  MessagesSquare,
  PenTool,
  Rocket,
  ScanSearch,
  Target,
  UserRound,
  Workflow,
} from "lucide-react";
import { useLang } from "../contexts/LanguageContext";
import MagneticButton from "../components/MagneticButton";
import SEO from "../components/SEO";
import Words from "../components/motion/Words";
import ScrubText from "../components/home/ScrubText";
import Schematic, { type SchematicSpec } from "../components/home/Schematic";
import SignalRail, { type RailItem } from "../components/home/SignalRail";
import PageHero from "../components/site/PageHero";
import PageSheet from "../components/site/PageSheet";
import SectionHead from "../components/site/SectionHead";
import RevealImage from "../components/site/RevealImage";
import SchematicPicture from "../components/site/SchematicPicture";
import PinnedSequence from "../components/site/PinnedSequence";
import PictureStage from "../components/site/PictureStage";
import ClosingBand from "../components/site/ClosingBand";
import DrawRule from "../components/site/DrawRule";
import Drift from "../components/site/Drift";
import Rise from "../components/site/Rise";

/**
 * About page.
 *
 * Section by section:
 *   hero        the world picture, the title, and an index of the page
 *   statement   what the company does, filling in as it is read, beside two
 *               pictures that travel at different speeds
 *   principles  "How we work": one pinned stage, the three principles scroll
 *               past it and each one is drawn as a schematic over its picture
 *   office      the registered office: the remote engagement drawn step by
 *               step over the world picture, beside the office picture with
 *               its caption, the address and the social links
 *   close       the closing band
 */

// Shown only on this page. Contact and Footer keep t.about.address unchanged.
// Raanzlr is the registered entity; the page name, the footer and schema.org
// `legalName` all say the same thing, so a parser resolves one organisation
// rather than two competing ones at the same address.
const ABOUT_ENTITY_NAME = "Raanzlr";
const ABOUT_ADDRESS_LINE1 = "4030 Plaza Dr #3 #15 (10030)";
const ABOUT_ADDRESS_LINE2 = "Casper, WY 82604";

const SOCIAL = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/Raanzlr",
    path: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/raanzlr.tech",
    path: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/raanzlr",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
];

// The drawings are wordless, so they need no translation, and each one only
// pictures what its own paragraph already names.

const W = 320;
const H = 200;

/** Direct communication: you, the conversation, the team doing the work. */
const DIRECT_SPEC: SchematicSpec = {
  width: W,
  height: H,
  nodes: [
    { id: "you", x: 48, y: 100, icon: UserRound },
    { id: "talk", x: 160, y: 100, icon: MessagesSquare, kind: "signal" },
    { id: "team", x: 272, y: 100, kind: "emblem" },
  ],
  wires: [
    { from: "you", to: "talk" },
    { from: "talk", to: "team" },
  ],
};

/** Quality from the start: code, tests, performance, documentation. */
const QUALITY_SPEC: SchematicSpec = {
  width: W,
  height: H,
  nodes: [
    { id: "code", x: 40, y: 100, icon: CodeXml, kind: "signal" },
    { id: "tests", x: 120, y: 100, icon: FlaskConical },
    { id: "speed", x: 200, y: 100, icon: Gauge },
    { id: "docs", x: 280, y: 100, icon: FileText },
  ],
  wires: [
    { from: "code", to: "tests" },
    { from: "tests", to: "speed" },
    { from: "speed", to: "docs" },
  ],
};

/** A fitted solution: goals and workflow first, then the design, then the build. */
const FIT_SPEC: SchematicSpec = {
  width: W,
  height: H,
  nodes: [
    { id: "goals", x: 44, y: 52, icon: Target },
    { id: "flow", x: 44, y: 148, icon: Workflow },
    { id: "design", x: 160, y: 100, icon: PenTool, kind: "signal" },
    { id: "build", x: 276, y: 100, kind: "emblem" },
  ],
  wires: [
    { from: "goals", to: "design" },
    { from: "flow", to: "design" },
    { from: "design", to: "build" },
  ],
};

/** The remote engagement: discovery, planning, development, launch, support. */
const REMOTE_SPEC: SchematicSpec = {
  width: W,
  height: H,
  nodes: [
    { id: "discover", x: 34, y: 100, icon: ScanSearch },
    { id: "plan", x: 97, y: 100, icon: ClipboardList },
    { id: "develop", x: 160, y: 100, icon: CodeXml, kind: "signal" },
    { id: "launch", x: 223, y: 100, icon: Rocket },
    { id: "support", x: 286, y: 100, icon: Headphones },
  ],
  wires: [
    { from: "discover", to: "plan" },
    { from: "plan", to: "develop" },
    { from: "develop", to: "launch" },
    { from: "launch", to: "support" },
  ],
};

/** One drawing and one picture per principle, in order. */
const PRINCIPLE_SPECS = [DIRECT_SPEC, QUALITY_SPEC, FIT_SPEC];
const PRINCIPLE_PICTURES = [
  "/services/ai-chatbots.webp",
  "/services/consulting.webp",
  "/services/ui-ux.webp",
];

/** Copy that is stored in capitals is shown with only its first letter
    capitalised. Arabic has no case and passes through unchanged. */
const sentenceCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

/** Latin text (the postal address) kept in left-to-right order inside
    right-to-left copy, so its numbers and punctuation do not reorder. */
function Ltr({ children }: { children: React.ReactNode }) {
  return (
    <span dir="ltr" className="inline-block">
      {children}
    </span>
  );
}

export default function About() {
  const { t, isAr } = useLang();

  const officeLabel = sentenceCase(t.about.hq);
  const contactLabel = isAr ? "تواصل معنا" : "Contact Us";

  const index = useMemo(
    () => [
      { id: "principles", label: t.about.principlesTitle },
      { id: "office", label: officeLabel },
    ],
    [t, officeLabel],
  );
  const rail = useMemo<RailItem[]>(
    () => [...index, { id: "start", label: contactLabel }],
    [index, contactLabel],
  );

  return (
    <div className="relative isolate bg-canvas text-ink">
      <SEO pageKey="about" path="/about" pageType="AboutPage" />
      <SignalRail items={rail} label={isAr ? "أقسام الصفحة" : "Page sections"} />

      <PageHero
        title={t.about.title}
        image="/about-hero-global.webp"
        imageWidth={2000}
        imageHeight={848}
        imagePosition="50% 44%"
        foot={
          <nav aria-label={isAr ? "في هذه الصفحة" : "On this page"} className="border-t border-rule pt-fib-13">
            <ul className="flex flex-wrap gap-x-fib-34">
              {index.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="focus-ring group inline-flex min-h-11 items-center gap-fib-8 text-base font-semibold text-ink-2 hover:text-ink"
                  >
                    <span className="link-draw">{item.label}</span>
                    <ArrowDown
                      aria-hidden
                      className="ease-move h-4 w-4 text-signal-text [--ease-ms:300ms] group-hover:translate-y-0.5"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        }
      />

      <PageSheet>
        {/* STATEMENT: what the company does, filling in as it is read. The
            two pictures overlap and travel at different speeds. */}
        <section id="statement" className="pb-[var(--section-gap)] pt-[calc(var(--section-gap)*0.618)]">
          <div className="shell lg:grid lg:grid-cols-13 lg:items-center lg:gap-x-fib-34">
            <ScrubText className="t-statement lg:col-span-8" text={t.about.sub} />
            <div className="mt-fib-55 lg:col-span-5 lg:col-start-9 lg:mt-0">
              <RevealImage
                src="/services/custom-ai.webp"
                from="end"
                className="ms-auto aspect-[1/1.272] w-[76.4%]"
              />
              <Drift distance={-30} className="relative z-10 -mt-[23.6%] w-[61.8%]">
                <RevealImage
                  src="/services/workflow-automation.webp"
                  from="start"
                  delay={0.18}
                  drift={3}
                  className="aspect-[1.272/1] w-full"
                />
              </Drift>
            </div>
          </div>
        </section>

        {/* PRINCIPLES: one pinned stage, the three principles scroll past it. */}
        <section
          id="principles"
          className="scroll-mt-fib-89 border-t border-rule bg-paper-2/50 pb-[var(--section-gap)] pt-[var(--section-gap)] lg:pb-0"
        >
          <div className="shell">
            <SectionHead title={t.about.principlesTitle} />
            <PinnedSequence
              className="mt-fib-21 lg:mt-0"
              items={t.about.values}
              stage={(active) => {
                const shown = Math.min(active, PRINCIPLE_SPECS.length - 1);
                return (
                  <PictureStage pictures={PRINCIPLE_PICTURES} active={shown}>
                    <div className="absolute inset-0 flex items-center justify-center p-[9%]">
                      <Schematic spec={PRINCIPLE_SPECS[shown]} flip={isAr} className="h-full w-full" />
                    </div>
                  </PictureStage>
                );
              }}
            >
              {(value, i) => (
                <>
                  {PRINCIPLE_SPECS[i] ? (
                    <SchematicPicture
                      src={PRINCIPLE_PICTURES[i]}
                      spec={PRINCIPLE_SPECS[i]}
                      flip={isAr}
                      className="mb-fib-34 aspect-[1.618/1] w-full lg:hidden"
                    />
                  ) : null}
                  <span aria-hidden className="t-data text-signal-text">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="t-title mt-fib-13 lg:text-3xl">{value.title}</h3>
                  <p className="t-body mt-fib-13 max-w-[26.7rem] text-lg">{value.desc}</p>
                </>
              )}
            </PinnedSequence>
          </div>
        </section>

        {/* OFFICE: registered in the United States, delivered remotely. */}
        <section id="office" className="section-pad scroll-mt-fib-89 border-t border-rule">
          <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
            <div className="lg:col-span-8">
              <Words as="h2" className="t-section" text={t.about.hqTitle} />
              <Rise as="p" className="t-lead mt-fib-21 max-w-[34rem]" delay={0.15}>
                {t.about.hqDesc}
              </Rise>
              {/* the stages the paragraph names, drawn in order */}
              <SchematicPicture
                src="/about-hero-global.webp"
                spec={REMOTE_SPEC}
                flip={isAr}
                from="start"
                className="mt-fib-34 aspect-[1.618/1] w-full"
              />
            </div>

            <Drift distance={28} className="mt-fib-55 lg:col-span-5 lg:col-start-9 lg:mt-0">
              <div className="group">
                <RevealImage
                  src="/company.webp"
                  alt="Global operations"
                  width={1400}
                  height={1050}
                  dark
                  from="end"
                  position="62% 40%"
                  className="aspect-[1/1.272] w-full sm:aspect-[1.272/1]"
                  imgClassName="ease-move [--ease-ms:900ms] group-hover:scale-[1.04]"
                >
                  <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-canvas via-canvas/75 to-transparent" />
                  <div className="absolute inset-x-5 bottom-5 sm:inset-x-6 sm:bottom-6">
                    <p className="text-sm font-semibold text-signal-text">{officeLabel}</p>
                    <p className="mt-fib-5 text-base font-semibold text-ink">{ABOUT_ENTITY_NAME}</p>
                    <p className="text-base text-ink-2">
                      <Ltr>
                        {ABOUT_ADDRESS_LINE1}, {ABOUT_ADDRESS_LINE2}
                      </Ltr>
                    </p>
                    <p className="mt-fib-8 text-xs leading-relaxed text-ink-2">
                      {isAr
                        ? "تعاون مرن • تواصل مستمر • حلول مصممة للنمو"
                        : "Flexible collaboration • Continuous communication • Solutions designed for growth"}
                    </p>
                  </div>
                </RevealImage>
              </div>

              <div className="mt-fib-34">
                <DrawRule />
                <Rise className="pt-fib-34">
                  <address className="flex items-start gap-fib-13 not-italic">
                    <MapPin aria-hidden className="mt-fib-5 h-5 w-5 flex-none text-signal-text" strokeWidth={1.5} />
                    <span className="t-body">
                      <span className="block font-semibold text-ink">{ABOUT_ENTITY_NAME}</span>
                      <span className="block">
                        <Ltr>{ABOUT_ADDRESS_LINE1}</Ltr>
                      </span>
                      <span className="block">
                        <Ltr>{ABOUT_ADDRESS_LINE2}</Ltr>
                      </span>
                    </span>
                  </address>

                  <div className="mt-fib-21 flex flex-wrap items-center gap-fib-13">
                    <span className="text-base font-medium text-ink-2">
                      {isAr ? "تابعنا:" : "Follow us:"}
                    </span>
                    {SOCIAL.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.label}
                        className="focus-ring ease-move flex h-11 w-11 items-center justify-center rounded-xl border border-rule-strong bg-paper-2/70 text-ink-2 [--ease-ms:300ms] hover:-translate-y-0.5 hover:border-signal hover:text-signal-text"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="h-[1.125rem] w-[1.125rem]"
                          aria-hidden="true"
                          focusable="false"
                        >
                          <path d={s.path} />
                        </svg>
                      </a>
                    ))}
                  </div>
                </Rise>
              </div>
            </Drift>
          </div>
        </section>

        {/* The closing link was a plain link before the redesign and sent no
            analytics event, so the button is left uncounted here as well. */}
        <ClosingBand
          title={
            isAr
              ? "هل لديك مشروع أو فكرة ترغب في تطويرها؟"
              : "Do you have a project or idea you want to develop?"
          }
          text={
            isAr
              ? "سواء كنت تخطط لتطوير منصة جديدة، أو أتمتة العمليات داخل شركتك، أو دمج تقنيات الذكاء الاصطناعي في أعمالك، يسعد فريق Raanzlr بالتعرف على احتياجاتك ومناقشة أفضل الحلول التي تناسب أهدافك. تواصل معنا لنبدأ الحديث حول مشروعك."
              : "Whether you're planning to develop a new platform, automate processes within your company, or integrate AI technologies into your business, the Raanzlr team is happy to learn about your needs and discuss the best solutions that fit your goals. Contact us to start the conversation about your project."
          }
        >
          <MagneticButton to="/contact" track={false}>
            {contactLabel}
          </MagneticButton>
        </ClosingBand>
      </PageSheet>
    </div>
  );
}
