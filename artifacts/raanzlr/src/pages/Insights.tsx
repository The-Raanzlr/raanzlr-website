import React, { useEffect, useId, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Mail, X } from "lucide-react";
import { useParams } from "react-router-dom";
import { Link } from "../components/LocalizedLink";
import { useLang } from "../contexts/LanguageContext";
import MagneticButton from "../components/MagneticButton";
import SEO from "../components/SEO";
import PageHero from "../components/site/PageHero";
import PageSheet from "../components/site/PageSheet";
import SectionHead from "../components/site/SectionHead";
import ClosingBand from "../components/site/ClosingBand";
import DrawRule from "../components/site/DrawRule";
import Drift from "../components/site/Drift";
import Flag from "../components/site/Flag";
import InsightCard, { type InsightCardProps } from "../components/site/InsightCard";
import InsightLead from "../components/site/InsightLead";
import { itemListSchema } from "../lib/pageSchema";
import { trackNewsletterSubscribe } from "../lib/analytics";
import { EASE_OUT } from "../lib/motion";
import {
  heroPost,
  pageCount,
  clampPage,
  pageSlice,
  archivePath,
} from "../lib/insightsPaging";
import { POSTS } from "../data/posts";
import { Post, fromStaticPost, fetchAllPosts, primedPosts } from "../lib/posts";
import Turnstile from "../components/Turnstile";

/**
 * Insights archive, also served at /insights/page/N.
 *
 * Section by section:
 *   hero      the page title over a picture; a shorter stage from page 2 on,
 *             with the page number above the title
 *   lead      page 1 only: the featured article as one large picture with
 *             its words set over it
 *   articles  the rest of the page as a varied, picture-led layout (a wide
 *             card beside a narrow one, a row of three, a full-width card
 *             with the picture beside the words, then the pair mirrored),
 *             with the offset cards drifting against the scroll
 *   pages     the pager: real links to /insights/page/N
 *   close     the closing band, which opens the newsletter sign-up
 */

const SUPABASE_URL = "https://dnpaagicskxzukeczifj.supabase.co";
const SUPABASE_ANON_KEY = (
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string) ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRucGFhZ2ljc2t4enVrZWN6aWZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE4OTYyNzksImV4cCI6MjA5NzQ3MjI3OX0.fI0GuwGnTQU7k7HOCwTBP2q0xIjR0s9bmDl0b9SfWN0"
).trim().replace(/^﻿/, "");

// ---------------------------------------------------------------------------
// SubscribeModal
// ---------------------------------------------------------------------------
interface SubscribeModalProps {
  open: boolean;
  onClose: () => void;
  isAr: boolean;
}

const fieldLabel = "mb-1.5 block text-[0.875rem] font-medium text-ink-2";
const fieldInput =
  "h-[2.875rem] w-full rounded-[0.625rem] border border-field-edge bg-paper-2 px-4 text-base text-ink outline-none placeholder:text-ink-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-signal";

function SubscribeModal({ open, onClose, isAr }: SubscribeModalProps) {
  const reduce = useReducedMotion();
  const ids = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [lang, setLang] = useState<"ar" | "en">(isAr ? "ar" : "en");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [robotError, setRobotError] = useState(false);
  const [captchaReset, setCaptchaReset] = useState(0);

  // Reset state each time modal opens
  useEffect(() => {
    if (open) {
      setName("");
      setEmail("");
      setCountry("");
      setLang(isAr ? "ar" : "en");
      setLoading(false);
      setSuccess(false);
      setError(null);
      setCaptchaToken(null);
      setRobotError(false);
      setCaptchaReset(n => n + 1);
    }
  }, [open]);

  // Escape closes the dialog.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!captchaToken) {
      setRobotError(true);
      setLoading(false);
      setTimeout(() => setRobotError(false), 3000);
      return;
    }

    try {
      // The submit-form edge function verifies the CAPTCHA token
      // server-side before inserting the subscriber.
      const res = await fetch(`${SUPABASE_URL}/functions/v1/submit-form`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          kind: "subscribe",
          token: captchaToken,
          data: { email, name, country: country || null, lang },
        }),
      });

      if (res.status === 201 || res.status === 200) {
        setSuccess(true);
        // Conversion signal. The subscriber email is deliberately not sent.
        // `lang` here is the subscriber's newsletter preference, not the site
        // locale: let pageContext() derive the locale from the URL instead.
        trackNewsletterSubscribe("insights_subscribe_modal");
        // TODO: Email notification sending is handled by n8n workflow
        // Set up Supabase webhook -> n8n -> email service (SendGrid/Resend) for automatic notifications
        setTimeout(() => {
          onClose();
        }, 2000);
      } else if (res.status === 409) {
        setError(isAr ? "أنت مشترك بالفعل!" : "You're already subscribed!");
      } else {
        const body = await res.json().catch(() => ({}));
        // Supabase unique violation code
        if (body?.code === "23505" || body?.message?.includes("unique") || body?.error === "already_subscribed") {
          setError(isAr ? "أنت مشترك بالفعل!" : "You're already subscribed!");
        } else {
          setError(isAr ? "حدث خطأ. حاول مرة أخرى." : "Something went wrong. Please try again.");
        }
      }
      if (!(res.status === 200 || res.status === 201)) {
        // Tokens are single-use; reset the widget so a retry can succeed
        setCaptchaToken(null);
        setCaptchaReset(n => n + 1);
      }
    } catch {
      setError(isAr ? "حدث خطأ في الاتصال." : "Connection error. Please try again.");
      setCaptchaToken(null);
      setCaptchaReset(n => n + 1);
    } finally {
      setLoading(false);
    }
  };

  const langButton = (value: "ar" | "en") =>
    `focus-ring min-h-11 rounded-[0.625rem] border px-4 text-[0.9375rem] font-semibold ${
      lang === value
        ? "border-signal bg-signal-soft text-signal-text"
        : "border-rule-strong text-ink-2 hover:border-ink-3 hover:text-ink"
    }`;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="subscribe-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex overflow-y-auto bg-canvas/80 p-4"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            key="subscribe-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${ids}-title`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={
              reduce
                ? { y: { duration: 0 }, opacity: { duration: 0.2 } }
                : { duration: 0.4, ease: EASE_OUT }
            }
            className="relative m-auto w-full max-w-md rounded-3xl border border-rule bg-paper p-6 text-ink shadow-2xl sm:p-8"
            dir={isAr ? "rtl" : "ltr"}
          >
            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              className="focus-ring absolute end-2.5 top-2.5 flex h-11 w-11 items-center justify-center rounded-full text-ink-3 hover:bg-paper-2 hover:text-ink"
              aria-label="Close"
            >
              <X aria-hidden className="h-4 w-4" />
            </button>

            {/* Header */}
            <div className="mb-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-signal-soft text-signal-text">
                <Mail aria-hidden className="h-5 w-5" />
              </span>
              <h2 id={`${ids}-title`} className="t-title mt-5">
                {isAr ? "اشترك في الرؤى" : "Subscribe to Insights"}
              </h2>
              <p className="t-body mt-2">
                {isAr
                  ? "احصل على إشعار عند نشر رؤى جديدة."
                  : "Get notified when we publish new AI and automation insights."}
              </p>
            </div>

            {success ? (
              <motion.div
                role="status"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  reduce
                    ? { y: { duration: 0 }, opacity: { duration: 0.2 } }
                    : { duration: 0.5, ease: EASE_OUT }
                }
                className="flex flex-col items-center gap-4 py-6 text-center"
              >
                <svg viewBox="0 0 48 48" className="h-14 w-14" aria-hidden="true" focusable="false">
                  <circle cx={24} cy={24} r={21} fill="none" stroke="var(--rule-strong)" strokeWidth={2} />
                  <motion.path
                    d="M14.5 24.8l6.4 6.4 12.6-13.6"
                    fill="none"
                    stroke="var(--ok)"
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT, delay: 0.15 }}
                  />
                </svg>
                <p className="t-title text-[1.25rem]">
                  {isAr ? "تم الاشتراك!" : "You're subscribed!"}
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label htmlFor={`${ids}-name`} className={fieldLabel}>
                    {isAr ? "الاسم الكامل" : "Full Name"} *
                  </label>
                  <input
                    id={`${ids}-name`}
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isAr ? "أدخل اسمك الكامل" : "Enter your full name"}
                    className={fieldInput}
                  />
                </div>

                <div>
                  <label htmlFor={`${ids}-email`} className={fieldLabel}>
                    {isAr ? "البريد الإلكتروني" : "Email"} *
                  </label>
                  <input
                    id={`${ids}-email`}
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isAr ? "أدخل بريدك الإلكتروني" : "you@example.com"}
                    className={fieldInput}
                  />
                </div>

                <div>
                  <label htmlFor={`${ids}-country`} className={fieldLabel}>
                    {isAr ? "الدولة" : "Country"}{" "}
                    <span className="font-normal text-ink-3">
                      ({isAr ? "اختياري" : "optional"})
                    </span>
                  </label>
                  <input
                    id={`${ids}-country`}
                    type="text"
                    autoComplete="country-name"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="Saudi Arabia, UAE, Egypt..."
                    className={fieldInput}
                  />
                </div>

                {/* Preferred newsletter language: the subscriber chooses which language their emails arrive in */}
                <div role="group" aria-labelledby={`${ids}-lang`}>
                  <p id={`${ids}-lang`} className={fieldLabel}>
                    {isAr ? "لغة النشرة" : "Newsletter language"} *
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setLang("ar")}
                      aria-pressed={lang === "ar"}
                      className={langButton("ar")}
                    >
                      العربية
                    </button>
                    <button
                      type="button"
                      onClick={() => setLang("en")}
                      aria-pressed={lang === "en"}
                      className={langButton("en")}
                    >
                      English
                    </button>
                  </div>
                  <p className="mt-1.5 text-[0.8125rem] text-ink-3">
                    {isAr ? "سنرسل لك المقالات الجديدة بهذه اللغة." : "We'll email you new articles in this language."}
                  </p>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-[0.625rem] border border-danger/40 bg-danger/10 px-4 py-3 text-[0.875rem] text-danger"
                  >
                    {error}
                  </p>
                )}

                {/* Robot check */}
                <div>
                  <Turnstile isAr={isAr} resetSignal={captchaReset} onToken={token => { setCaptchaToken(token); if (token) setRobotError(false); }} />
                  {robotError && (
                    <p role="alert" className="mt-1.5 text-[0.8125rem] text-danger">
                      {isAr ? "يرجى إكمال التحقق أولاً" : "Please complete the verification first."}
                    </p>
                  )}
                </div>

                <button type="submit" disabled={loading} className="btn btn-signal mt-1 w-full">
                  {loading
                    ? isAr
                      ? "جارٍ الإرسال..."
                      : "Subscribing..."
                    : isAr
                    ? "اشتراك"
                    : "Subscribe"}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// The varied layout of one archive page
// ---------------------------------------------------------------------------

interface Slot {
  /** column span and vertical offset of the card in the 12-column grid */
  cell: string;
  frame: string;
  layout: NonNullable<InsightCardProps["layout"]>;
  from: NonNullable<InsightCardProps["from"]>;
  /** pixels the card drifts against the scroll (0: it stands still) */
  drift: number;
}

const WIDE = "aspect-[16/10] w-full";
const TALL = "aspect-[4/3] w-full";

/**
 * Lays `count` cards out in rows that never repeat twice running: a wide
 * card beside a narrow one, a row of three, one full-width card with its
 * picture beside the words, then the pair mirrored. A short last row is
 * widened so no card is left alone in a narrow column.
 */
function arrange(count: number): Slot[] {
  const rows = [2, 3, 1, 2];
  const slots: Slot[] = [];
  for (let step = 0; slots.length < count; step++) {
    const kind = step % rows.length;
    const size = Math.min(rows[kind], count - slots.length);
    if (size === 1) {
      slots.push({
        cell: "md:col-span-12",
        frame: WIDE,
        layout: "row",
        from: step % 2 ? "end" : "start",
        drift: 0,
      });
    } else if (rows[kind] === 3 && size === 3) {
      for (let n = 0; n < 3; n++) {
        slots.push({
          cell: n === 1 ? "md:col-span-4 md:mt-16" : "md:col-span-4",
          frame: TALL,
          layout: "column",
          from: n === 1 ? "top" : "bottom",
          drift: n === 1 ? 34 : 0,
        });
      }
    } else if (rows[kind] === 3) {
      // two cards left where three were due: they share the row
      slots.push(
        { cell: "md:col-span-6", frame: WIDE, layout: "column", from: "start", drift: 0 },
        { cell: "md:col-span-6 md:mt-16", frame: WIDE, layout: "column", from: "end", drift: 34 },
      );
    } else if (kind === 0) {
      slots.push(
        { cell: "md:col-span-7", frame: WIDE, layout: "column", from: "start", drift: 0 },
        { cell: "md:col-span-5 md:mt-24", frame: TALL, layout: "column", from: "end", drift: 40 },
      );
    } else {
      slots.push(
        { cell: "md:col-span-5 md:mt-24", frame: TALL, layout: "column", from: "start", drift: 40 },
        { cell: "md:col-span-7", frame: WIDE, layout: "column", from: "end", drift: 0 },
      );
    }
  }
  return slots;
}

// ---------------------------------------------------------------------------
// Insights page
// ---------------------------------------------------------------------------
export default function Insights() {
  const { isAr } = useLang();

  // Start from the build-time Supabase payload when it is present, so the first
  // paint already shows the real articles instead of the static seed that then
  // gets swapped out under the reader.
  const [apiPosts, setApiPosts] = useState<Post[]>(() => primedPosts() ?? []);
  const [postsLoaded, setPostsLoaded] = useState(() => primedPosts() !== null);
  const [showSubscribe, setShowSubscribe] = useState(false);

  // Paging lives in the URL, not in component state. `/insights` is page 1 and
  // `/insights/page/N` is every page after it, so each one is a real,
  // prerendered, linkable document a crawler can reach without running JS.
  const { page: pageParam } = useParams<{ page?: string }>();
  const page = pageParam ? Number.parseInt(pageParam, 10) : 1;

  const staticPosts = POSTS.map(fromStaticPost);

  useEffect(() => {
    fetchAllPosts()
      .then(posts => {
        if (posts.length > 0) setApiPosts(posts);
        setPostsLoaded(true);
      })
      .catch(() => setPostsLoaded(true));
  }, []);

  const allPosts = postsLoaded && apiPosts.length > 0
    ? apiPosts
    : [...staticPosts];

  // Only the hero post is lifted out of the grid. Any other post flagged
  // `featured` stays in the list so it keeps an internal link. Hoisting all of
  // them used to leave the extras reachable from nowhere on the site.
  const featured = heroPost(allPosts);
  const totalPages = pageCount(allPosts);
  const pageSafe = clampPage(page, allPosts);
  const pagePosts = pageSlice(allPosts, pageSafe);

  // Every post actually rendered on this page: the hero (page 1 only;
  // archivePosts()/pageSlice() already exclude it from pagePosts) plus the
  // paged grid. Reflects what's on THIS page, matching the prev/next pair
  // below rather than the whole archive.
  const onPagePosts = pageSafe === 1 && featured ? [featured, ...pagePosts] : pagePosts;

  const L = (en: string, ar: string) => (isAr ? ar : en);
  const lead = pageSafe === 1 ? featured : null;
  const slots = arrange(pagePosts.length);
  const closeSubscribe = React.useCallback(() => setShowSubscribe(false), []);

  const pageLink =
    "focus-ring inline-flex h-11 min-w-11 items-center justify-center rounded-[0.625rem] border px-3 text-[0.9375rem] font-semibold tabular-nums";

  return (
    <>
    {/* Outside the page's own stacking context (`isolate` below), so the
        dialog also covers the site header. */}
    <SubscribeModal open={showSubscribe} onClose={closeSubscribe} isAr={isAr} />

    <div data-testid="insights-page" className="relative isolate bg-canvas text-ink">
      <SEO
        pageKey="insights"
        path={archivePath(pageSafe)}
        pageType="Blog"
        schema={itemListSchema(
          isAr ? "ar" : "en",
          archivePath(pageSafe),
          onPagePosts.map((p) => ({
            name: isAr ? p.title.ar : p.title.en,
            path: `/insights/${p.slug}`,
          })),
          isAr ? "مقالات Raanzlr" : "Raanzlr Insights articles",
        )}
        /* Page 2+ gets its own title/description so the prerenderer's
           duplicate-title guard passes and the SERP entry is honest. */
        title={pageSafe > 1 ? `Insights: Page ${pageSafe} of ${totalPages} · Raanzlr` : undefined}
        titleAr={pageSafe > 1 ? `المدونة: صفحة ${pageSafe} من ${totalPages} · Raanzlr` : undefined}
        /* Page 2+ needs its own description; five archive pages sharing page
           one's copy was the site's only duplicate-description case. */
        description={
          pageSafe > 1
            ? `Page ${pageSafe} of ${totalPages} in the Raanzlr archive: articles on AI agents, Arabic NLP, workflow automation and software delivery in the GCC and Türkiye.`
            : undefined
        }
        descriptionAr={
          pageSafe > 1
            ? `الصفحة ${pageSafe} من ${totalPages} في أرشيف Raanzlr: مقالات عن وكلاء الذكاء الاصطناعي ومعالجة اللغة العربية وأتمتة العمليات وتطوير البرمجيات في الخليج وتركيا.`
            : undefined
        }
        prevPath={pageSafe > 1 ? archivePath(pageSafe - 1) : undefined}
        nextPath={pageSafe < totalPages ? archivePath(pageSafe + 1) : undefined}
      />

      <PageHero
        title={L("Blog & Insights", "المدونة والرؤى")}
        lead={L(
          "We share articles and insights on artificial intelligence, business automation, software development, and systems integration. Our goal is to simplify technical concepts, review best practices, and discuss ideas that help companies leverage modern technologies in their operations.",
          "نشارك في هذه المدونة مقالات ورؤى حول الذكاء الاصطناعي، وأتمتة الأعمال، وتطوير البرمجيات، وتكامل الأنظمة. هدفنا تبسيط المفاهيم التقنية، واستعراض أفضل الممارسات، ومناقشة الأفكار التي تساعد الشركات على الاستفادة من التقنيات الحديثة في أعمالها.",
        )}
        image="/services/consulting.webp"
        imagePosition="62% 50%"
        size={pageSafe > 1 ? "compact" : "full"}
        above={
          pageSafe > 1 ? (
            <Flag>
              {L(`Page ${pageSafe} of ${totalPages}`, `صفحة ${pageSafe} من ${totalPages}`)}
            </Flag>
          ) : undefined
        }
      />

      <PageSheet>
        {/* LEAD: the featured article, page 1 only. */}
        {lead ? (
          <section
            className={`pt-[calc(var(--section-gap)*0.55)] ${
              pagePosts.length === 0 && totalPages <= 1 ? "pb-[var(--section-gap)]" : ""
            }`}
          >
            <div className="shell">
              <InsightLead
                to={`/insights/${lead.slug}`}
                title={isAr ? lead.title.ar : lead.title.en}
                excerpt={isAr ? lead.excerpt.ar : lead.excerpt.en}
                tag={isAr ? lead.tag.ar : lead.tag.en}
                flag={L("Featured", "مقالة مميزة")}
                image={lead.image}
                date={lead.date}
                readTime={lead.readTime}
                cta={L("Read Article", "اقرأ المقالة")}
              />
            </div>
          </section>
        ) : null}

        {/* ARTICLES: a varied layout, never a wall of identical cards. */}
        {pagePosts.length > 0 || totalPages > 1 ? (
          <section
            className={`pb-[var(--section-gap)] ${
              lead ? "pt-[calc(var(--section-gap)*0.8)]" : "pt-[calc(var(--section-gap)*0.55)]"
            }`}
          >
            <div className="shell">
              <SectionHead
                title={pageSafe === 1 ? L("More Articles", "مقالات أخرى") : L("All articles", "كل المقالات")}
              />
              <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-12 lg:mt-16">
                {pagePosts.map((post, i) => {
                  const slot = slots[i];
                  const row = slot.layout === "row";
                  return (
                    <Drift key={post.slug} distance={slot.drift} className={slot.cell}>
                      <InsightCard
                        to={`/insights/${post.slug}`}
                        title={isAr ? post.title.ar : post.title.en}
                        excerpt={isAr ? post.excerpt.ar : post.excerpt.en}
                        tag={isAr ? post.tag.ar : post.tag.en}
                        image={post.image}
                        date={post.date}
                        readTime={post.readTime}
                        cta={L("Read more", "اقرأ أكثر")}
                        layout={slot.layout}
                        from={slot.from}
                        frameClassName={slot.frame}
                        className={row ? "border border-rule bg-paper-2/70 p-4 sm:p-6" : ""}
                      />
                    </Drift>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="mt-[calc(var(--section-gap)*0.6)]">
                  <DrawRule />
                  <nav
                    className="flex flex-wrap items-center justify-center gap-2 pt-8"
                    aria-label={isAr ? "تصفح الصفحات" : "Insights pagination"}
                  >
                    {/* Real anchors, not buttons: pages 2+ were previously reachable
                        only by clicking a state-only control, so 37 articles had no
                        crawlable path from anywhere on the site. */}
                    {pageSafe > 1 && (
                      <Link to={archivePath(pageSafe - 1)} rel="prev" className="btn btn-quiet me-1">
                        <ArrowLeft aria-hidden className="h-4 w-4 rtl:rotate-180" />
                        {isAr ? "السابق" : "Prev"}
                      </Link>
                    )}
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                      <Link
                        key={n}
                        to={archivePath(n)}
                        aria-current={n === pageSafe ? "page" : undefined}
                        className={`${pageLink} ${
                          n === pageSafe
                            ? "border-signal bg-signal text-signal-ink"
                            : "border-rule-strong text-ink-2 hover:border-ink-3 hover:text-ink"
                        }`}
                      >
                        {n}
                      </Link>
                    ))}
                    {pageSafe < totalPages && (
                      <Link to={archivePath(pageSafe + 1)} rel="next" className="btn btn-quiet ms-1">
                        {isAr ? "التالي" : "Next"}
                        <ArrowRight aria-hidden className="h-4 w-4 rtl:rotate-180" />
                      </Link>
                    )}
                  </nav>
                </div>
              )}
            </div>
          </section>
        ) : null}

        {/* CLOSE: the newsletter sign-up. Not counted as a cta_click; the
            subscription itself is what the form reports. */}
        <ClosingBand
          title={L(
            "Want access to deeper articles and exclusive case studies?",
            "هل تريد الوصول إلى مقالات أعمق ودراسات حالة حصرية؟",
          )}
          text={L(
            "Get notified when we publish new AI and automation insights.",
            "احصل على إشعار عند نشر رؤى جديدة.",
          )}
        >
          <MagneticButton
            onClick={() => setShowSubscribe(true)}
            track={false}
            testId="insights-subscribe"
          >
            {L("Subscribe to Our Newsletter", "اشترك في النشرة الإخبارية")}
          </MagneticButton>
        </ClosingBand>
      </PageSheet>
    </div>
    </>
  );
}
