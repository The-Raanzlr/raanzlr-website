import React from "react";
import { useLang } from "../contexts/LanguageContext";
import { GUIDE_LABELS, type ServiceGuide as Guide } from "../data/serviceGuides";
import CompareTable from "./CompareTable";
import FaqList from "./FaqList";
import { Reveal } from "./Reveal";
import TextLink from "./TextLink";

const h2Cls = "font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-chrome text-balance";

function Section({ children }: { children: React.ReactNode }) {
  return (
    <section className="relative py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">{children}</div>
    </section>
  );
}

function CheckList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h2 className="font-display text-xl sm:text-2xl font-semibold text-foreground">{title}</h2>
      <ul className="mt-5 divide-y divide-foreground/10 border-y border-foreground/10">
        {items.map((item) => (
          <li key={item} className="py-3.5 text-foreground/75 leading-relaxed">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The body of a service page that has a full guide, below the hero. */
export default function ServiceGuide({ guide }: { guide: Guide }) {
  const { lang, isAr } = useLang();
  const labels = GUIDE_LABELS[lang];
  const { options, systems, steps, factors, exchange, faq } = guide;

  return (
    <>
      <Section>
        <Reveal>
          <h2 className={h2Cls}>{options.title}</h2>
        </Reveal>
        <Reveal className="mt-8">
          <CompareTable
            columns={options.columns}
            rows={options.rows.map((row) => ({ name: row.name, a: row.enough, b: row.notEnough }))}
          />
          {options.note && (
            <p className="mt-6 max-w-3xl text-sm text-foreground/70 leading-relaxed">
              {options.note.text} <TextLink link={options.note.link} />
            </p>
          )}
        </Reveal>
      </Section>

      {systems && (
        <Section>
          <Reveal>
            <h2 className={h2Cls}>{systems.title}</h2>
            <p className="mt-4 max-w-3xl text-foreground/70 leading-relaxed">{systems.intro}</p>
          </Reveal>
          <Reveal className="mt-8">
            <CompareTable
              columns={systems.columns}
              rows={systems.rows.map((row) => ({
                name: row.name,
                a: row.condition,
                b: <TextLink link={row.source} />,
              }))}
            />
          </Reveal>
        </Section>
      )}

      <Section>
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <h2 className={h2Cls}>{steps.title}</h2>
            <p className="mt-4 text-foreground/70 leading-relaxed">{steps.intro}</p>
          </Reveal>
          <ol className="divide-y divide-foreground/10 border-y border-foreground/10 lg:col-span-8">
            {steps.items.map((step, i) => (
              <li key={step.title} className="flex gap-5 py-6">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/5 text-sm text-cyan-300"
                  aria-hidden
                >
                  {(i + 1).toLocaleString(isAr ? "ar-EG" : "en-US")}
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-2 text-foreground/70 leading-relaxed">{step.desc}</p>
                  {step.source && (
                    <p className="mt-2 text-sm">
                      <TextLink link={step.source} />
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section>
        <Reveal>
          <h2 className={h2Cls}>{factors.title}</h2>
        </Reveal>
        <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {factors.items.map((item) => (
            <Reveal key={item.title} className="border-s-2 border-cyan-400/30 ps-5">
              <h3 className="font-display text-lg font-semibold text-foreground">{item.title}</h3>
              <p className="mt-2 text-foreground/70 leading-relaxed">{item.desc}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-x-10 gap-y-10 md:grid-cols-2">
          <Reveal>
            <CheckList title={exchange.needTitle} items={exchange.need} />
          </Reveal>
          <Reveal>
            <CheckList title={exchange.getTitle} items={exchange.get} />
          </Reveal>
        </div>
      </Section>

      <Section>
        <Reveal>
          <h2 className={h2Cls}>{faq.title}</h2>
        </Reveal>
        <div className="mt-8">
          <FaqList items={faq.items} sourceLabel={labels.sourceLabel} />
        </div>
        <p className="mt-5 text-sm text-foreground/70">{labels.checkedOn}</p>
      </Section>
    </>
  );
}
