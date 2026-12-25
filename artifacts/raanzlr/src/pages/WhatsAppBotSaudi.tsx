import React from "react";
import { ArrowRight, CheckCircle2, ExternalLink, Mail } from "lucide-react";
import { useLang } from "../contexts/LanguageContext";
import { Link } from "../components/LocalizedLink";
import { Reveal, Stagger, StaggerItem } from "../components/Reveal";
import HeroIn from "../components/HeroIn";
import PulseDivider from "../components/PulseDivider";
import MagneticButton from "../components/MagneticButton";
import AnswerBlock from "../components/AnswerBlock";
import SEO from "../components/SEO";
import { WhatsAppButton } from "../components/WhatsAppButton";
import { marketServiceSchema } from "../lib/pageSchema";
import { trackEmailClick } from "../lib/analytics";
import { WHATSAPP_BOT, WHATSAPP_BOT_PATH, type PageLink } from "../data/whatsappBotSaudi";

const EMAIL = "info@raanzlr.com";
/** Opens the service form with this service already selected. */
const CONTACT_PATH = `/contact?service=${encodeURIComponent("AI Agents & Chatbots")}`;

const h2Cls = "font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-chrome text-balance";
const cardCls = "h-full rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-6";

/** One of our own pages, or an official source that opens in a new tab. */
function TextLink({ link }: { link: PageLink }) {
  if (!/^https?:/.test(link.href)) {
    return (
      <Link to={link.href} className="text-cyan-300 hover:underline">
        {link.label}
      </Link>
    );
  }
  // The icon is tied to the last word so it never wraps onto a line of its own.
  const cut = link.label.lastIndexOf(" ") + 1;
  return (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-cyan-300 hover:underline">
      {link.label.slice(0, cut)}
      <span className="whitespace-nowrap">
        {link.label.slice(cut)}
        <ExternalLink className="ms-1 inline h-3 w-3 align-baseline opacity-60" aria-hidden />
      </span>
    </a>
  );
}

export default function WhatsAppBotSaudi() {
  const { lang, isAr } = useLang();
  const c = WHATSAPP_BOT[lang];
  const { comparison } = c;

  return (
    <div className="relative">
      <SEO
        title={WHATSAPP_BOT.en.seoTitle}
        titleAr={WHATSAPP_BOT.ar.seoTitle}
        description={WHATSAPP_BOT.en.metaDescription}
        descriptionAr={WHATSAPP_BOT.ar.metaDescription}
        path={WHATSAPP_BOT_PATH}
        schema={marketServiceSchema({
          locale: lang,
          path: WHATSAPP_BOT_PATH,
          serviceName: c.h1,
          serviceType: "WhatsApp chatbot development",
          description: c.metaDescription,
          countryCode: "SA",
          areaName: isAr ? "المملكة العربية السعودية" : "Saudi Arabia",
        })}
      />

      {/* Hero */}
      <section className="relative overflow-hidden pt-28 sm:pt-32">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="noise absolute inset-0" />
        <div className="absolute -top-20 end-0 h-[500px] w-[500px] rounded-full bg-cyan-400/10 blur-[120px]" />
        <div className="relative mx-auto max-w-6xl px-6 lg:px-8 py-14 sm:py-20">
          <HeroIn as="p" className="text-xs font-mono-accent uppercase tracking-[0.18em] text-cyan-300">
            {c.eyebrow}
          </HeroIn>
          <HeroIn
            as="h1"
            delay={0.08}
            className="mt-5 max-w-4xl font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.08] tracking-tighter text-chrome text-balance"
          >
            {c.h1}
          </HeroIn>
          <HeroIn as="p" delay={0.16} className="mt-6 max-w-3xl text-base md:text-lg text-foreground/70 leading-relaxed">
            {c.lead}
          </HeroIn>
          <HeroIn delay={0.24} className="mt-8">
            <MagneticButton to={CONTACT_PATH} ctaLocation="whatsapp_bot_hero">
              {c.cta}
            </MagneticButton>
          </HeroIn>
        </div>
      </section>

      <PulseDivider />

      {/* Definition */}
      <section className="relative py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <AnswerBlock question={c.answer.q} answer={c.answer.a} />
        </div>
      </section>

      {/* The problem */}
      <section className="relative py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <Reveal>
            <h2 className={`${h2Cls} max-w-3xl`}>{c.problem.title}</h2>
          </Reveal>
          <Stagger className="mt-10 grid sm:grid-cols-2 gap-x-10 gap-y-8">
            {c.problem.items.map((item) => (
              <StaggerItem key={item.title} className="border-s-2 border-cyan-400/30 ps-5">
                <h3 className="font-display text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-foreground/70 leading-relaxed">{item.desc}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* What the bot does */}
      <section className="relative py-12 sm:py-16 bg-foreground/[0.01]">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <Reveal>
            <h2 className={h2Cls}>{c.tasks.title}</h2>
          </Reveal>
          <Stagger className="mt-10 grid sm:grid-cols-2 gap-5">
            {c.tasks.items.map((item) => (
              <StaggerItem key={item.title}>
                <div className={cardCls}>
                  <CheckCircle2 className="h-5 w-5 text-cyan-400" aria-hidden />
                  <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-foreground/70 leading-relaxed">{item.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal>
            <div className="mt-6 rounded-2xl border border-cyan-400/20 bg-cyan-500/[0.04] p-6 sm:p-8">
              <h3 className="font-display text-lg font-semibold text-foreground">{c.tasks.rulesTitle}</h3>
              <div className="mt-3 grid md:grid-cols-2 gap-x-10 gap-y-3 text-foreground/70 leading-relaxed">
                {c.tasks.rules.map((rule) => (
                  <p key={rule}>{rule}</p>
                ))}
              </div>
              <p className="mt-4 text-sm">
                <TextLink link={c.tasks.rulesSource} />
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Examples */}
      <section className="relative py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <Reveal>
            <h2 className={h2Cls}>{c.examples.title}</h2>
          </Reveal>
          <Stagger className="mt-10 grid lg:grid-cols-3 gap-5">
            {c.examples.items.map((item) => (
              <StaggerItem key={item.title}>
                <article className={`${cardCls} flex flex-col`}>
                  <p className="text-xs text-cyan-300">{c.examples.tag}</p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-foreground">{item.title}</h3>
                  <dl className="mt-5 space-y-3 text-sm leading-relaxed">
                    <div className="me-8 rounded-2xl rounded-ss-md border border-foreground/10 bg-foreground/[0.04] px-4 py-3">
                      <dt className="text-xs text-foreground/70">{c.examples.customer}</dt>
                      <dd className="mt-1 text-foreground/85">{item.message}</dd>
                    </div>
                    <div className="ms-8 rounded-2xl rounded-se-md border border-cyan-400/25 bg-cyan-400/[0.07] px-4 py-3">
                      <dt className="text-xs text-cyan-300">{c.examples.bot}</dt>
                      <dd className="mt-1 text-foreground/85">{item.reply}</dd>
                    </div>
                  </dl>
                  <p className="mt-5 text-sm text-foreground/70 leading-relaxed">{item.result}</p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Ready-made platform or custom bot. Below `md` each row becomes a card;
          the roles keep the table readable for screen readers either way. */}
      <section className="relative py-12 sm:py-16 bg-foreground/[0.01]">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <Reveal>
            <h2 className={h2Cls}>{comparison.title}</h2>
            <p className="mt-4 max-w-3xl text-foreground/70 leading-relaxed">{comparison.intro}</p>
          </Reveal>
          <Reveal>
            <table role="table" className="mt-10 block w-full text-start leading-relaxed md:table md:table-fixed md:border-collapse">
              <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
                <tr role="row" className="md:border-b md:border-foreground/15">
                  <th role="columnheader" scope="col" className="w-1/5 px-4 py-4 text-start text-sm font-medium text-foreground/70">
                    {comparison.aspect}
                  </th>
                  <th role="columnheader" scope="col" className="px-4 py-4 text-start font-display font-semibold text-foreground">
                    {comparison.colA}
                  </th>
                  <th role="columnheader" scope="col" className="px-4 py-4 text-start font-display font-semibold text-cyan-300">
                    {comparison.colB}
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup" className="block space-y-4 md:table-row-group">
                {comparison.rows.map((row) => (
                  <tr
                    key={row.aspect}
                    role="row"
                    className="block rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-5 md:table-row md:rounded-none md:border-0 md:border-b md:bg-transparent"
                  >
                    <th role="rowheader" scope="row" className="block text-start font-display font-semibold text-foreground md:table-cell md:px-4 md:py-5 md:align-top md:text-sm">
                      {row.aspect}
                    </th>
                    <td role="cell" className="mt-4 block text-foreground/70 md:table-cell md:px-4 md:py-5 md:align-top">
                      <span className="mb-0.5 block text-xs text-foreground/70 md:hidden" aria-hidden>
                        {comparison.colA}
                      </span>
                      {row.a}
                    </td>
                    <td role="cell" className="mt-4 block text-foreground/80 md:table-cell md:px-4 md:py-5 md:align-top">
                      <span className="mb-0.5 block text-xs text-cyan-300 md:hidden" aria-hidden>
                        {comparison.colB}
                      </span>
                      {row.b}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
          <Reveal>
            <div className="mt-8 max-w-3xl">
              <h3 className="font-display text-lg font-semibold text-foreground">{comparison.noteTitle}</h3>
              <p className="mt-2 text-foreground/70 leading-relaxed">{comparison.note}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* How we work */}
      <section className="relative py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <Reveal>
            <h2 className={h2Cls}>{c.process.title}</h2>
            <p className="mt-4 max-w-3xl text-foreground/70 leading-relaxed">{c.process.intro}</p>
          </Reveal>
          <Stagger className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {c.process.steps.map((step, i) => (
              <StaggerItem key={step.title}>
                <div className={cardCls}>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/5 text-sm text-cyan-300" aria-hidden>
                    {(i + 1).toLocaleString(isAr ? "ar-EG" : "en-US")}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-2 text-sm text-foreground/70 leading-relaxed">{step.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* FAQ: answers stay open, nothing sits behind a click */}
      <section className="relative py-12 sm:py-16 bg-foreground/[0.01]">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <Reveal>
            <h2 className={h2Cls}>{c.faq.title}</h2>
          </Reveal>
          <div className="mt-8 divide-y divide-foreground/10 border-y border-foreground/10">
            {c.faq.items.map((item) => (
              <div key={item.q} className="grid gap-x-10 gap-y-3 py-7 md:grid-cols-12">
                <h3 className="font-display text-lg font-semibold leading-snug text-foreground md:col-span-4">{item.q}</h3>
                <div className="md:col-span-8">
                  <p className="text-foreground/70 leading-relaxed">{item.a}</p>
                  {item.links && (
                    <p className="mt-3 text-sm text-foreground/70">{c.sourceLabel}</p>
                  )}
                  {item.links && (
                    <ul className="mt-1 space-y-1 text-sm leading-relaxed">
                      {item.links.map((link) => (
                        <li key={link.href}>
                          <TextLink link={link} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 text-sm text-foreground/70">{c.checkedOn}</p>
        </div>
      </section>

      {/* Contact */}
      <section className="relative py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-cyan-400/20 bg-gradient-to-b from-cyan-500/[0.06] to-transparent p-8 sm:p-12">
              <div className="absolute inset-0 bg-grid opacity-20" />
              <div className="relative">
                <h2 className={h2Cls}>{c.contact.title}</h2>
                <p className="mt-4 max-w-2xl text-foreground/70 leading-relaxed">{c.contact.desc}</p>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                  <MagneticButton to={CONTACT_PATH} ctaLocation="whatsapp_bot_contact">
                    {c.contact.cta}
                  </MagneticButton>
                  <WhatsAppButton pageName={c.h1} location="whatsapp_bot_contact" />
                  <p className="flex flex-wrap items-center gap-2 text-sm text-foreground/70">
                    <Mail className="h-4 w-4 text-cyan-400" aria-hidden />
                    {c.contact.emailLabel}
                    <a
                      href={`mailto:${EMAIL}`}
                      dir="ltr"
                      onClick={() => trackEmailClick("whatsapp_bot_contact", lang)}
                      className="text-cyan-300 hover:underline"
                    >
                      {EMAIL}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Related pages */}
      <section className="relative pb-16 pt-4">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <h2 className="font-display text-lg font-semibold text-foreground">{c.related.title}</h2>
          <ul className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {c.related.links.map((link) => (
              <li key={link.href}>
                <Link
                  to={link.href}
                  className="flex h-full items-center justify-between gap-4 rounded-2xl border border-foreground/10 bg-foreground/[0.02] px-5 py-4 text-sm text-foreground/75 hover:border-cyan-400/25 hover:text-cyan-300 transition-colors"
                >
                  {link.label}
                  <ArrowRight className="h-4 w-4 shrink-0 text-cyan-400 rtl:rotate-180" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
