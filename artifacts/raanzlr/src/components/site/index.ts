/**
 * The site kit: the page-level pieces every inner page is built from, so
 * each page matches the home page. Every file documents its own props in a
 * header comment; this file is the map.
 *
 * A page, top to bottom
 *
 *   <div className="relative isolate bg-canvas text-ink">
 *     <SEO ... />
 *     <PageHero title=... lead=... image=...> actions </PageHero>
 *     <PageSheet>
 *       <section className="section-pad"> ... </section>
 *       <section className="section-pad border-t border-rule bg-paper-2/50"> ... </section>
 *       <ClosingBand title=... text=...> actions </ClosingBand>
 *     </PageSheet>
 *   </div>
 *
 * Stage and frame
 * - PageHero          dark opening stage: picture, the page's <h1>, lead,
 *                     slots above the heading, for actions and at the foot
 * - PageSheet         the paper sheet that follows the hero, with the living
 *                     backdrop pinned behind its sections
 * - PageBackdrop      that backdrop on its own (PageSheet already includes it)
 * - ClosingBand       the dark closing section with the live signal field
 *
 * Inside a section
 * - SectionHead       heading (word-by-word reveal), optional lead and link
 * - Rise              standard entrance for anything that is not a heading
 * - DrawRule          a hairline that draws in from the reading-start edge
 * - Drift             moves a block a little against the scroll, for depth
 * - RevealImage       a picture that wipes in, settles and then drifts
 * - SchematicPicture  a RevealImage with a schematic drawing itself on top
 * - PinnedSequence    one pinned stage, a sequence of panels scrolling past
 * - PictureStage      the dark stage for PinnedSequence: pictures that wipe
 *                     between steps, with a drawing for the active one
 * - AccordionRow      a question that opens; the answer is always in the HTML
 * - Flag              a small status pill
 * - ServiceCard       a service as a picture-led link; hover draws how it works
 * - SERVICE_SCHEMATICS  the schematic for each service, by slug
 *
 * House rules the kit already follows, and pages should too
 * - Colours only through the tokens (`bg-paper`, `text-ink-2`, `border-rule`,
 *   `bg-signal` ...). Heroes and the closing band are dark islands (class
 *   `dark`); everything else follows the theme.
 * - Motion is transforms, opacity and clip-path, eased with the curves in
 *   `src/lib/motion.ts`, and always has a reduced-motion path.
 * - Tailwind's transition utilities do not work on this site while motion is
 *   allowed (an unlayered rule in index.css outranks them). For a hover or
 *   state change that should ease, use the recipes `.ease-fade`, `.ease-move`
 *   and `.ease-rows` (see the "Site pages" block at the end of index.css).
 * - Prerender safety: never read `window` or `document` during render, and
 *   never let the first render depend on `useReducedMotion()` for anything
 *   but a transition. Hidden-until-revealed states are framer-motion
 *   `initial` values with `opacity: 0`.
 * - Reading direction: logical utilities (`ms-`, `ps-`, `start-`), mirrored
 *   arrows, text split by word only.
 */

export { default as PageHero } from "./PageHero";
export type { PageHeroProps } from "./PageHero";
export { default as PageSheet } from "./PageSheet";
export type { PageSheetProps } from "./PageSheet";
export { default as PageBackdrop } from "./PageBackdrop";
export { default as ClosingBand } from "./ClosingBand";
export type { ClosingBandProps } from "./ClosingBand";
export { default as SectionHead } from "./SectionHead";
export type { SectionHeadProps } from "./SectionHead";
export { default as Rise } from "./Rise";
export type { RiseProps } from "./Rise";
export { default as DrawRule } from "./DrawRule";
export type { DrawRuleProps } from "./DrawRule";
export { default as Drift } from "./Drift";
export type { DriftProps } from "./Drift";
export { default as RevealImage } from "./RevealImage";
export type { RevealImageProps } from "./RevealImage";
export { default as SchematicPicture } from "./SchematicPicture";
export type { SchematicPictureProps } from "./SchematicPicture";
export { default as PinnedSequence } from "./PinnedSequence";
export type { PinnedSequenceProps } from "./PinnedSequence";
export { default as PictureStage } from "./PictureStage";
export type { PictureStageProps } from "./PictureStage";
export { default as AccordionRow } from "./AccordionRow";
export type { AccordionRowProps } from "./AccordionRow";
export { default as Flag } from "./Flag";
export type { FlagProps } from "./Flag";
export { default as ServiceCard } from "./ServiceCard";
export type { ServiceCardProps } from "./ServiceCard";
export { SERVICE_SCHEMATICS } from "./serviceSchematics";
