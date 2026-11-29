---
name: raanzlr-insight-post
description: >-
  Research, write, illustrate and submit one bilingual (English + Arabic) insight
  article for raanzlr.com as a DRAFT that a human reviews and publishes in /admin.
  Use whenever asked to create, draft, write or generate an insight / blog post /
  article for Raanzlr, when the scheduled insight-post automation runs, or when
  asked to compare new AI models, tools or trends for Raanzlr's audience. Never
  publishes anything itself.
---

# Raanzlr insight post: draft pipeline

**Output:** one **published** row in Supabase `posts`, created through the
`create-post-draft` edge function with `submit-draft.mjs --publish` (owner's
direction, 2026-11-15: publish directly, no manual review). Publishing fires the
site rebuild automatically, so the post is prerendered and in the sitemap about
a minute later. Because nobody reviews it first, the checker must pass with zero
errors and you must re-read the whole post against the rules below before
publishing. If you cannot get it clean, submit without `--publish` (a draft)
and say why in the report.

Everything below comes from `docs/HANDOFF.md` (the contractor's final hand-over)
plus the owner's direction. When they conflict, the handoff's honesty rules win.

## Non-negotiable rules (docs/HANDOFF.md §5)

1. **No claim of client work, results or proof.** Banned: "our clients", "we have
   deployed", "trusted by", "most clients see X%", naming platforms as past
   integrations. Raanzlr is described by capability, never by track record.
2. **Every number needs a named, dated, checked source**, linked in References.
   If you cannot source it, cut it. Say whether a benchmark figure is
   vendor-reported or independently measured.
3. **No invented entity facts** (founder, team, office, phone). Registered
   address Casper, Wyoming is the only confirmed one.
4. **Publish only new posts through `submit-draft.mjs --publish`; never edit a
   published post, never commit drafts to git** (the repo is public). Working
   files live in `~/.raanzlr/drafts/<slug>/`.
5. **Paid Higgsfield generation is approved** (see Visuals); keep it to about two images and at most one short clip per post.

## 1. Pick the topic

The topic must connect to a Raanzlr **service** and at least one **market**,
and ideally an **industry**. The owner wants **one new draft every day**
(scheduled task `raanzlr-daily-insight-draft`). Daily volume is only safe if
every draft is genuinely useful: Google's scaled-content policy targets many
near-identical pages, so never write two posts that answer the same question,
and never pad a thin topic to hit the length. Two lanes, alternating:

- **Commercial backlog** (default, roughly 4 of every 5 posts): the 30-title
  calendar in `docs/HANDOFF.md` Appendix A §8.3. Take the next unwritten one.
  When it runs out, write new commercial pieces in the same clusters (a
  service × industry or service × market question a buyer actually asks).
- **News + connect** (owner's request): something genuinely new in the last
  ~30 days that a business buyer should understand, such as a new frontier
  model release (e.g. a new Claude, GPT or Gemini), compared for business use
  with a comparison table, benchmark charts and a clear "what to use it for".

Before choosing, list what exists so you don't duplicate a live post or a draft:

```bash
node tools/insights/submit-draft.mjs --list
```

Live link targets (use only these; the checker verifies against the live sitemap):

- Services: `ai-chatbots` (AI agents), `workflow-automation`, `ai-video-dubbing`,
  `web-development` (custom software), `mobile-apps`, `custom-ai` (RAG / document
  AI), `crm-integration` (CRM & API integrations), `ui-ux`, `dashboards`, `consulting`
- Industries: `finance`, `retail`, `healthcare`, `education`, `logistics`,
  `hospitality`, `legal`, `manufacturing`
- Markets: `saudi-arabia`, `uae`, `qatar`, `kuwait`, `bahrain`, `oman`, `syria`,
  `turkey`, `europe`, `united-states`, `canada`

## 2. Research

- Use WebSearch + WebFetch. Prefer primary sources: vendor announcements and
  model cards, official benchmark leaderboards (and their dates/versions),
  regulator and government pages, then reputable press.
- Keep a source log while you research: publisher, title, date, URL, and the
  exact fact taken from it. Every number in the article must map to a row.
- When sources disagree, say so or leave the number out. Paraphrase; at most one
  short quote per article, attributed.

## 3. Structure

7 to 10 sections, 1,200 to 1,800 English words (the References section doesn't count).
Articles with 4+ sections get an automatic linked table of contents.

1. **Answer-first opener**: the heading states the takeaway; the body answers the
   reader's question in the first two sentences.
2. **Substance sections** (3 to 6): what changed, how the options compare, costs
   and limits, how to choose. Use `### ` sub-headings and `- ` lists where they
   help scanning.
3. **Comparison table** in one of them, whenever you compare options (models,
   tools, approaches). Put the option you'd actually recommend for a common case
   in `highlightColumn`, and explain why in the text.
4. **Chart** wherever a sourced number series tells the story faster than prose
   (benchmarks, prices, adoption). Multi-series bar/line for side-by-side models.
5. **"What this means for business automation"** (exact heading; Arabic heading
   exactly `ماذا يعني هذا لأتمتة الأعمال؟`): 80 to 140 words, capability-based, says
   what Raanzlr can build for this situation, links 2+ services and 1+ market.
   This is the "we can offer this" section; it must not claim past results.
6. **References**: one `- [Publisher: Title (Month YYYY)](url)` line per source,
   3 minimum.

Always add `faq_en` + `faq_ar` (3 to 5 Q/As, 40 to 80 words each, real questions
buyers search for; the page renders them at the end and emits FAQPage schema)
and an `answer_block_*` (one Q/A, 40 to 80 words). Both locales, always.

### Body markup the article page renders

- New line = new paragraph. `### Heading` = sub-heading. `- item` = bullet list.
- `**bold**` for a key term (sparingly).
- `[text](/en/services/ai-chatbots)` internal link (Arabic body: `/ar/...`).
- `[text](https://...)` external link (opens in a new tab).

Field reference and a complete example: `references/post-template.json`.

## 4. Write English, then Arabic

- **English voice:** plain, specific, editorial. Short paragraphs. No hype words
  (revolutionary, cutting-edge, game-changer), no "in today's fast-paced world".
  Concrete examples over adjectives.
- **No em or en dashes, in English or Arabic** (owner's direction, 2026-11-29:
  readers take them as a sign of AI writing). Not one, in any field: titles,
  excerpts, headings, bodies, captions, FAQ, answer block, SEO fields, table
  cells, chart titles and labels, reference lines. Write an aside with commas or
  parentheses, put a colon before an explanation or list, split two clauses with
  a full stop, and spell ranges out ("2 to 4 weeks", "$5,000 to $15,000",
  "2024 to 2026"; Arabic "من ٢ إلى ٤ أسابيع"). Never swap in a hyphen instead.
  The checker fails the post on any em or en dash.
- **Arabic:** load the `arabic-content-writter` skill and write the Arabic as a
  native editor would, not as a translation. Hard rules it enforces: no em or en
  dashes anywhere, no rule-of-three triads, no fake `من X إلى Y` ranges, no
  `وليس` / `ليس فقط` negative parallelism, no theatrical closing lines, no
  promotional superlatives. Product and model names stay in Latin script.
- **SEO:** `seo_title_*` ≤ 60 chars (the site appends " | Raanzlr"),
  `seo_description_*` 140 to 160 chars, `seo_keywords_*` a short comma list.
- **Slug:** keyword-first, lowercase, hyphens, no date suffix, ideally ≤ 60 chars.
- **Tag:** reuse an existing tag family (AI Agents, Automation, Custom Software,
  AI Models, or an industry name) so the Insights hub stays tidy.
- **Date:** leave `published_at` unset; the reviewer picks date and time in /admin.

## 5. Visuals (owner's direction, 2026-09-28: every post gets Higgsfield media)

Every post ships with **a Higgsfield cover and at least one Higgsfield section
image**, and optionally one short clip. Charts and tables still carry the data.

**How to generate (changed 2026-11-29).** Use the helper below. It calls the
`higgsfield` command line tool, which is installed and signed in on the owner's
machine. Do **not** look for Higgsfield generation tools in the Claude
connector: the connector can only read the balance and past results. Twelve
posts (15 to 29 November 2026) went out with the fallback schematic because the
runs waited for a connector tool that no longer exists.

```bash
node tools/insights/hf-image.mjs --check
node tools/insights/hf-image.mjs --out ~/.raanzlr/drafts/<slug>/cover.jpg --prompt "<what the cover shows>"
node tools/insights/hf-image.mjs --out ~/.raanzlr/drafts/<slug>/section-4.webp --prompt "<what the section picture shows>"
```

1. `--check` prints the credits left. Exit code 2 from any call means Higgsfield
   cannot be used right now (tool missing, signed out, out of credits): go to
   the fallback cover below and say so in the report.
2. Each call makes one 16:9 picture with `gpt_image_2_6` (about 2 credits,
   about a minute), then crops and saves it at 1600x900. Use `.jpg` for the
   cover (link previews on every platform read it) and `.webp` for section
   pictures. Start the cover and the section picture as two background commands
   so they run at the same time.
3. Write only the **subject**: the objects in the picture and how they relate,
   in two to four plain sentences. The helper adds the house style itself (deep
   navy ground, cyan light, no text, no people), so do not repeat it. A good
   subject: "A long queue of small blank speech bubbles enters from the left.
   Most pass through a central glowing node and leave with a check mark. A few
   are lifted onto a brighter line that leads to a support headset."
4. The picture must illustrate the article's idea (not decoration), and the
   section picture must show something different from the cover. Never depict a
   real company's product, interface or logo, never a flag, and never put
   figures in a picture; numbers belong in charts with sources.
5. Open every saved picture with the Read tool before using it. Run the command
   once more if a picture has garbled text, a logo, people, or looks off brand;
   if the second try is also wrong, leave that picture out.
6. **Clip (optional, one per post at most, 7.5 credits):** the cover brought to
   life, placed on a section that has no picture, chart or table (usually the
   first). Describe what moves in the cover, nothing new:
   `higgsfield generate create kling3_0_turbo --prompt "Slow gentle push in. <what moves: packets travel along the lines, the gear turns slowly>. Seamless loop, calm slow motion, the composition stays the same, no text, no letters, no new objects, no people, no camera shake, no cuts." --start-image ~/.raanzlr/drafts/<slug>/cover.jpg --duration 5 --resolution 720p --aspect_ratio 16:9 --wait --wait-timeout 15m --json`
   Download `result_url` (about 3 MB), then shrink it to about 400 KB:
   `ffmpeg -v error -y -i clip-src.mp4 -an -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -movflags +faststart ~/.raanzlr/drafts/<slug>/clip.mp4`
   Pull three frames and look at them (first, middle, last); if the subject
   drifts out of frame near the end, cut the clip there with `-frames:v <n>`.
   If the command reports a lost connection, check
   `higgsfield generate list --json` before retrying: the job usually finished
   and was already charged. If the clip cannot be made, publish without it.

**Using the media in the post:** in `post.json` set `"image": "cover.jpg"` and,
on the section the picture belongs to, `"image": "section-4.webp"` (paths are
relative to `post.json`; `submit-draft.mjs` sends them along and the endpoint
stores them in `blog-images`). A clip goes on its section as
`"video": "clip.mp4"` together with `"image": "cover.jpg"`, which the page uses
as the still frame before the clip plays (the endpoint stores the clip in
`blog-videos`). Set `aiGenerated: true` on every section that carries
generated media and give it an `imageCaption` (EN + AR) that says what the
picture or clip shows. Never reference a raw 2K PNG or an uncompressed clip: a
payload over 3 MB is refused.

**Web images:** you may find and use a real image related to the subject only
when its licence allows reuse (Wikimedia Commons CC0 / CC BY / public domain,
Unsplash, Pexels, or a vendor press/media kit that grants editorial use). Record
the licence, set `imageCredit: { label: "<Author or org> / <licence>", url:
<source page> }`, and never use an image whose licence you cannot confirm. Do
not screenshot or re-host benchmark sites or vendor charts; rebuild the data as
a chart or table and link the source.

**Fallback cover:** only when `hf-image.mjs` exits with code 2 (Higgsfield
cannot be used) or fails twice in a row, do not stop: render the brand
schematic with `node tools/insights/cover.mjs cover-spec.json cover.png` (free)
as the cover, carry the data with charts and tables, and put
"NO HIGGSFIELD PICTURES" with the reason on the first line of the report so the
owner can fix it. A missing connector tool is never a reason for the fallback.

**Cost awareness:** each post spends about 4 credits on two pictures, plus 7.5
if it has a clip. Skip the clip when it adds nothing.

## 6. Check, submit, report

```bash
mkdir -p ~/.raanzlr/drafts/<slug>          # post.json and its pictures live here, never in the repo
node tools/insights/check-post.mjs ~/.raanzlr/drafts/<slug>/post.json
node tools/insights/submit-draft.mjs ~/.raanzlr/drafts/<slug>/post.json --publish
```

Exit code 3 / "NOT PUBLISHED" means the endpoint only saved a draft (the
deployed function lacks publish support); report it, don't retry in a loop.

Fix every ERROR (the checker enforces the rules above, including live internal
links and dashes in either language). Read the warnings and fix what's reasonable. Re-running
submit on the same slug updates the draft; a slug that is already published is
refused by design.

Then report to the owner: title, slug, word count, number of sources, the two
preview links the script prints, and anything a reviewer should double-check
(e.g. a benchmark figure that only one source reports).

## Credentials and infrastructure (for maintenance)

- Endpoint + token: `~/.raanzlr/automation.json` (created at setup, never in git).
  Source of the function: `supabase/functions/create-post-draft/index.ts`.
- Rebuild on publish: Supabase trigger `public.request_site_rebuild()` on
  `posts` calls the Vercel deploy hook stored in Vault as
  `vercel_deploy_hook_main`. Drafts never trigger it.
- Article renderer: `artifacts/raanzlr/src/pages/InsightPost.tsx`; post types:
  `artifacts/raanzlr/src/lib/posts.ts`.
