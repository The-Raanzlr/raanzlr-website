import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock, PenLine, RefreshCw } from "lucide-react";
import { Link, Navigate } from "../components/LocalizedLink";
import { useLang } from "../contexts/LanguageContext";
import MagneticButton from "../components/MagneticButton";
import SEO from "../components/SEO";
import Words from "../components/motion/Words";
import ScrubText from "../components/home/ScrubText";
import PageHero from "../components/site/PageHero";
import PageSheet from "../components/site/PageSheet";
import SectionHead from "../components/site/SectionHead";
import AccordionRow from "../components/site/AccordionRow";
import ClosingBand from "../components/site/ClosingBand";
import DrawRule from "../components/site/DrawRule";
import Drift from "../components/site/Drift";
import Rise from "../components/site/Rise";
import ArticleProse from "../components/site/ArticleRich";
import ArticleFigure from "../components/site/ArticleFigure";
import ArticleChart from "../components/site/ArticleChart";
import ArticleTable from "../components/site/ArticleTable";
import ArticleContents, { ArticleProgress } from "../components/site/ArticleContents";
import InsightCard, {
  InsightTag,
  formatInsightDate,
  readTimeLabel,
} from "../components/site/InsightCard";
import { faqPageSchema } from "../lib/pageSchema";
import { toIsoDateTime, toIsoDateModified } from "../lib/date";
import { relatedPosts } from "../lib/insightsPaging";
import { POSTS } from "../data/posts";
import {
  Post,
  ADMIN_TOKEN_KEY,
  fromStaticPost,
  fetchPost,
  fetchPostAsAdmin,
  fetchAllPosts,
  primedPosts,
} from "../lib/posts";

/**
 * Article page.
 *
 * Section by section:
 *   hero        the cover as a full stage: back link and topic above the
 *               title, the excerpt under it, then date, read time, updated
 *               date and author along the foot
 *   answer      the answer-first block (when the post has one): a real
 *               heading and a standalone paragraph that fills in as it is read
 *   article     a reading column of about seventy characters. Each section
 *               opens under a line that draws in, with its heading rising
 *               word by word; pictures and clips wipe open in rounded frames;
 *               tables and charts take the full width of the column. On wide
 *               screens the contents list holds beside it and marks the
 *               section on screen; a thin line across the top of the screen
 *               shows how far through the article the reader is
 *   questions   the FAQ (when the post has one), every answer in the HTML
 *   read next   three neighbouring articles, with their covers
 *   close       the closing band
 *
 * The article text is in the first render: the post is seeded synchronously
 * from the build-time payload, and nothing that carries copy waits on an
 * effect.
 */

/** The post to show before any network request: build-time payload, else seed. */
function seedPost(slug?: string): Post | undefined {
  const fromBuild = primedPosts()?.find((p) => p.slug === slug);
  if (fromBuild) return fromBuild;
  const fromSeed = POSTS.find((p) => p.slug === slug);
  return fromSeed ? fromStaticPost(fromSeed) : undefined;
}

/** The three "read next" posts, from the same source as seedPost. */
function seedOthers(slug?: string): Post[] {
  const fromBuild = primedPosts();
  if (fromBuild) return relatedPosts(fromBuild, slug, 3);
  return relatedPosts(POSTS.map(fromStaticPost), slug, 3);
}

/** A section that lists sources is set as a numbered list, without a drop cap. */
const REFERENCES_RE = /references|sources|مصادر|المراجع/i;

// The hero heading is an article title, which runs longer than a page name:
// one step down from the display size so three lines still fit the stage.
const HERO_TITLE =
  "[&_h1]:text-[length:clamp(2rem,1.2rem_+_2.7vw,3.75rem)] [&_h1]:leading-[1.128]";
const SECTION_TITLE =
  "t-section max-w-[43.2rem] text-[length:clamp(1.625rem,1.25rem_+_1.4vw,2.25rem)] leading-[1.128]";

const backLink =
  "focus-ring group inline-flex min-h-11 items-center gap-fib-8 text-base font-medium text-ink-2 hover:text-ink";
const backArrow =
  "ease-move h-4 w-4 [--ease-ms:300ms] group-hover:-translate-x-0.5 rtl:rotate-180 rtl:group-hover:translate-x-0.5";

export default function InsightPost() {
  const { slug } = useParams<{ slug: string }>();
  const { isAr } = useLang();

  // Seeded synchronously, not in an effect: the build-time prerender only runs
  // the first render pass, so a post that arrives via useEffect would ship as a
  // bare loading page with no <h1> and no article schema.
  //
  // seedPost/seedOthers prefer the build-time Supabase payload over the static
  // seed in src/data/posts.ts. Rendering the seed first and swapping once the
  // fetch resolved is what made a stale article flash before the real one.
  const [post, setPost] = useState<Post | null | undefined>(() => seedPost(slug));
  const [others, setOthers] = useState<Post[]>(() => seedOthers(slug));
  // "?preview" lets a signed-in admin read a draft before publishing it. Always
  // "off" on the server and on first paint, so hydration never diverges.
  const [preview, setPreview] = useState<"off" | "on" | "signed-out">("off");

  // The element whose reading progress drives the top line and the contents.
  const articleRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!slug) return;

    // Re-seed on slug change: the initializers above only run on first mount.
    const staticPost = POSTS.find((p) => p.slug === slug);
    setPost(seedPost(slug));
    setOthers(seedOthers(slug));

    const wantsPreview = new URLSearchParams(window.location.search).has("preview");
    let adminToken: string | null = null;
    if (wantsPreview) {
      try {
        adminToken = sessionStorage.getItem(ADMIN_TOKEN_KEY);
      } catch {
        /* storage blocked: treated as signed out */
      }
    }
    setPreview(!wantsPreview ? "off" : adminToken ? "on" : "signed-out");

    // Fetch from API (may override static). A preview reads drafts too.
    (adminToken ? fetchPostAsAdmin(slug, adminToken) : fetchPost(slug))
      .then((apiPost) => {
        if (apiPost) setPost(apiPost);
        else {
          if (adminToken) setPreview("signed-out");
          if (!staticPost) setPost(null);
        }
      })
      .catch(() => {});

    // Also refresh "others" from full API posts list
    fetchAllPosts()
      .then((posts) => {
        const apiOthers = relatedPosts(posts, slug, 3);
        if (apiOthers.length > 0) setOthers(apiOthers);
      })
      .catch(() => {});
  }, [slug]);

  const sections = post?.sections ?? [];
  const contents = useMemo(
    () =>
      sections.map((section, i) => ({
        id: `section-${i + 1}`,
        label: (isAr ? section.heading?.ar : section.heading?.en) ?? "",
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [post, isAr],
  );

  if (post === undefined)
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper text-base text-ink-3">
        Loading...
      </div>
    );
  if (post === null) {
    if (preview === "off") return <Navigate to="/insights" replace />;
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-fib-21 text-center">
        <p className="t-body max-w-[26.7rem]">
          Draft preview needs an admin session. Sign in at{" "}
          <a
            href="/admin"
            className="rounded-sm font-medium text-signal-text underline underline-offset-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
          >
            /admin
          </a>{" "}
          in this tab, then open the preview link again.
        </p>
      </div>
    );
  }

  const L = (en: string, ar: string) => (isAr ? ar : en);
  const title = isAr ? post.title.ar : post.title.en;
  const tag = isAr ? post.tag.ar : post.tag.en;

  // Both optional and unset on most posts (see the Post.faq / Post.answerBlock
  // doc comments in src/lib/posts.ts). Rendered only when present.
  const answerBlock = isAr ? post.answerBlock?.ar : post.answerBlock?.en;
  const faqItems = isAr ? post.faq?.ar : post.faq?.en;
  const faqSchema = faqItems?.length
    ? faqPageSchema(isAr ? "ar" : "en", `/insights/${post.slug}`, faqItems)
    : null;

  // The updated date is shown only when Supabase reports a genuine later
  // edit that lands on a different day, the same test the schema uses.
  const modifiedIso = toIsoDateModified(post.updatedAt, post.date);
  const published = formatInsightDate(post.date, isAr);
  const updated = modifiedIso ? formatInsightDate(modifiedIso, isAr) : "";
  const showUpdated = Boolean(updated) && updated !== published;

  // Wide screens get the contents beside any article with more than one
  // section; narrow screens only for long ones, where it earns its row.
  const hasContents = sections.length >= 2;
  const contentsOnNarrow = sections.length >= 4;
  const mainCols = hasContents
    ? "lg:col-span-8 lg:col-start-6"
    : "lg:col-span-8 lg:col-start-3";

  const metaIcon = "h-4 w-4 flex-none text-signal-text";

  return (
    // Keyed by the article, so moving from one article to the next (a "read
    // next" card) starts every reveal again instead of reusing the last page.
    <div
      key={post.slug}
      data-testid="insight-post-page"
      className="relative isolate bg-canvas text-ink"
    >
      <SEO
        title={`${post.seo?.titleEn || post.title.en} | Raanzlr`}
        titleAr={`${post.seo?.titleAr || post.title.ar} | Raanzlr`}
        description={post.seo?.descriptionEn || post.excerpt.en}
        descriptionAr={post.seo?.descriptionAr || post.excerpt.ar}
        path={`/insights/${post.slug}`}
        type="article"
        image={post.image}
        noIndex={preview !== "off"}
        schema={faqSchema ?? undefined}
        article={{
          publishedTime: toIsoDateTime(post.date),
          // Only emitted when Supabase reports a genuine later edit; SEO.tsx
          // omits dateModified entirely when this is undefined.
          modifiedTime: modifiedIso,
          author: post.author || "Raanzlr",
          section: post.tag.en,
          tags: [post.tag.en],
        }}
      />

      {preview !== "off" && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-[34rem] rounded-xl border border-warn/60 bg-paper px-fib-13 py-fib-13 text-center text-xs font-medium text-warn shadow-lg"
        >
          {preview === "on"
            ? "Admin preview: drafts show here before they are public. This view is not indexed."
            : "Admin session missing or expired: sign in at /admin, then reopen the preview."}
        </div>
      )}

      <ArticleProgress target={articleRef} />

      <PageHero
        className={HERO_TITLE}
        title={title}
        lead={isAr ? post.excerpt.ar : post.excerpt.en}
        image={post.image || undefined}
        imageWidth={1600}
        imageHeight={900}
        above={
          <>
            <Link to="/insights" className={backLink}>
              <ArrowLeft aria-hidden className={backArrow} />
              <span className="link-draw">{L("Back to Insights", "العودة إلى المدونة")}</span>
            </Link>
            {tag ? <InsightTag tone="signal">{tag}</InsightTag> : null}
          </>
        }
        foot={
          <ul className="flex flex-wrap items-center gap-x-fib-34 gap-y-fib-8 border-t border-rule pt-fib-13 text-base text-ink-2">
            <li className="flex items-center gap-fib-8">
              <CalendarDays aria-hidden className={metaIcon} />
              <time dateTime={toIsoDateTime(post.date)} suppressHydrationWarning>
                {published}
              </time>
            </li>
            <li className="flex items-center gap-fib-8">
              <Clock aria-hidden className={metaIcon} />
              {readTimeLabel(post.readTime, isAr)}
            </li>
            {showUpdated ? (
              <li className="flex items-center gap-fib-8">
                <RefreshCw aria-hidden className={metaIcon} />
                <span>
                  {L("Updated", "آخر تحديث")}{" "}
                  <time dateTime={modifiedIso} suppressHydrationWarning>
                    {updated}
                  </time>
                </span>
              </li>
            ) : null}
            {post.author ? (
              <li className="flex items-center gap-fib-8">
                <PenLine aria-hidden className={metaIcon} />
                <span>
                  {L("By", "بقلم")} {post.author}
                </span>
              </li>
            ) : null}
          </ul>
        }
      />

      <PageSheet>
        {/* ARTICLE. A veil of paper keeps the living backdrop quiet behind
            the reading column; it shows at full strength again further down.
            The veil takes the sheet's top corners, or it would square them. */}
        <section className="rounded-t-4xl bg-paper/70 pb-[var(--section-gap)] pt-[calc(var(--section-gap)*0.618)]">
          <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
            {/* Answer-first block for AEO: a real <h2> and a standalone
                paragraph in the prerendered DOM (ScrubText writes an ordinary
                paragraph and only starts filling it after mount). */}
            {answerBlock ? (
              <div className={`mb-fib-55 lg:row-start-1 lg:mb-fib-55 ${mainCols}`}>
                <div className="rounded-3xl border border-rule bg-paper-2/80 p-fib-21 sm:p-fib-34 lg:p-fib-55">
                  <DrawRule tone="signal" className="mb-fib-34 w-20" />
                  <Words
                    as="h2"
                    className="t-section text-[length:clamp(1.5rem,1.2rem_+_1.2vw,2.125rem)] leading-[1.128]"
                    text={answerBlock.q}
                  />
                  <ScrubText
                    className="t-lead mt-fib-21 max-w-[43.2rem] text-ink"
                    text={answerBlock.a}
                  />
                </div>
              </div>
            ) : null}

            {hasContents ? (
              <aside
                className={`mb-fib-34 lg:col-span-3 lg:col-start-1 lg:row-start-1 lg:row-end-3 lg:mb-0 lg:block ${
                  contentsOnNarrow ? "" : "hidden"
                }`}
              >
                <div className="lg:sticky lg:top-28 lg:max-h-[calc(100svh-9rem)] lg:overflow-y-auto lg:pe-fib-13 lg:ps-fib-2">
                  <ArticleContents
                    items={contents}
                    label={L("In this article", "محتويات المقال")}
                    target={articleRef}
                  />
                </div>
              </aside>
            ) : null}

            <article
              ref={articleRef}
              className={`min-w-0 ${answerBlock ? "lg:row-start-2" : "lg:row-start-1"} ${mainCols}`}
            >
              {sections.map((section, i) => {
                const heading = (isAr ? section.heading?.ar : section.heading?.en) ?? "";
                const body = (isAr ? section.body?.ar : section.body?.en) ?? "";
                const caption = isAr ? section.imageCaption?.ar : section.imageCaption?.en;
                const isReferences = REFERENCES_RE.test(
                  `${section.heading?.en ?? ""} ${section.heading?.ar ?? ""}`,
                );
                const hasMedia = Boolean(section.image || section.video);
                return (
                  <section
                    key={i}
                    id={`section-${i + 1}`}
                    className={`scroll-mt-fib-89 ${i > 0 ? "mt-fib-55 lg:mt-fib-89" : ""}`}
                  >
                    {i > 0 ? <DrawRule className="mb-fib-34 lg:mb-fib-55" /> : null}
                    <Words as="h2" className={SECTION_TITLE} text={heading} />

                    {hasMedia ? (
                      <ArticleFigure
                        className="mb-fib-34 mt-fib-34"
                        image={section.image}
                        video={section.video}
                        alt={caption || heading}
                        caption={caption}
                        credit={section.imageCredit}
                        aiGenerated={section.aiGenerated}
                        isAr={isAr}
                      />
                    ) : null}

                    <div className={`max-w-[43.2rem] ${hasMedia ? "" : "mt-fib-21"}`}>
                      <ArticleProse
                        text={body}
                        dropCap={i === 0 && !isAr && !isReferences}
                        references={isReferences}
                      />
                    </div>

                    {section.table ? <ArticleTable table={section.table} isAr={isAr} /> : null}
                    {section.chart ? <ArticleChart chart={section.chart} isAr={isAr} /> : null}
                  </section>
                );
              })}

              {/* the way back, at the end of the reading column */}
              <footer className="mt-fib-55 max-w-[43.2rem] lg:mt-fib-89">
                <DrawRule />
                <Rise className="flex flex-wrap items-center justify-between gap-x-fib-21 gap-y-fib-8 pt-fib-21">
                  <Link to="/insights" className={backLink}>
                    <ArrowLeft aria-hidden className={backArrow} />
                    <span className="link-draw">{L("Back to Insights", "العودة إلى المدونة")}</span>
                  </Link>
                  {tag ? (
                    <span className="inline-flex min-h-7 items-center rounded-full border border-rule-strong px-fib-13 text-xs font-medium leading-none text-ink-2">
                      {tag}
                    </span>
                  ) : null}
                </Rise>
              </footer>
            </article>
          </div>
        </section>

        {/* QUESTIONS. Only when the post defines them; mirrored as FAQPage
            schema above. Every answer is in the HTML whether its row is open
            or not. */}
        {faqItems && faqItems.length > 0 ? (
          <section className="section-pad border-t border-rule">
            <div className="shell lg:grid lg:grid-cols-13 lg:gap-x-fib-34">
              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-28">
                  <Words
                    as="h2"
                    className="t-section"
                    text={L("Frequently asked questions", "أسئلة شائعة")}
                  />
                </div>
              </div>
              <Rise
                className="mt-fib-34 border-t border-rule lg:col-span-8 lg:col-start-6 lg:mt-0"
                delay={0.1}
              >
                {faqItems.map((item, i) => (
                  <AccordionRow key={i} question={item.q} answer={item.a} defaultOpen={i === 0} />
                ))}
              </Rise>
            </div>
          </section>
        ) : null}

        {/* READ NEXT: the article's neighbours in the archive. */}
        {others.length > 0 ? (
          <section className="section-pad border-t border-rule bg-paper-2/50">
            <div className="shell">
              <SectionHead
                title={L("More Articles", "مقالات أخرى")}
                link={{ to: "/insights", label: L("All articles", "كل المقالات") }}
              />
              <div className="mt-fib-55 grid gap-x-fib-34 gap-y-fib-55 md:grid-cols-3 lg:mt-fib-55">
                {others.map((p, i) => (
                  <Drift key={p.slug} distance={i === 1 ? 30 : 0}>
                    <InsightCard
                      to={`/insights/${p.slug}`}
                      title={isAr ? p.title.ar : p.title.en}
                      tag={isAr ? p.tag.ar : p.tag.en}
                      image={p.image}
                      date={p.date}
                      readTime={p.readTime}
                      cta={L("Read more", "اقرأ أكثر")}
                      delay={i * 0.08}
                      from={i === 1 ? "top" : "bottom"}
                      frameClassName="aspect-[1.272/1] w-full"
                    />
                  </Drift>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <ClosingBand
          title={L(
            "Let's discuss how this applies to your business.",
            "دعنا نناقش كيف ينطبق هذا على عملك.",
          )}
          text={L(
            "A senior engineer reviews every inquiry and responds within one business day.",
            "يراجع مهندس أول كل استفسار ويرد خلال يوم عمل واحد.",
          )}
        >
          <MagneticButton to="/contact">{L("Start a Conversation", "ابدأ محادثة")}</MagneticButton>
        </ClosingBand>
      </PageSheet>
    </div>
  );
}
