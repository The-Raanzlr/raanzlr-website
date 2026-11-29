import React, { useId, useState } from "react";
import { Plus } from "lucide-react";

/**
 * AccordionRow: one question that opens to show its answer. The same row the
 * home page uses for its FAQ preview.
 *
 * The answer is ALWAYS in the DOM and is collapsed with CSS, never
 * conditionally rendered, so the prerendered page carries every answer for
 * crawlers and answer engines (which is also what makes FAQPage structured
 * data legitimate). The row collapses by animating `grid-template-rows`
 * from 0fr to 1fr (the `.ease-rows` recipe in index.css; it is instant under
 * reduced motion), and `visibility` keeps a collapsed answer out of the tab
 * order and the screen reader buffer.
 *
 * Stack rows inside a container with a top border:
 *
 *   <div className="border-t border-rule">
 *     {faq.map((item, i) => (
 *       <AccordionRow key={item.q} question={item.q} answer={item.a} defaultOpen={i === 0} />
 *     ))}
 *   </div>
 *
 * Props
 * - question     the question, shown on the button
 * - answer       the answer text (rendered as a paragraph)
 * - children     use instead of `answer` when the answer needs markup
 * - defaultOpen  start open (default false)
 * - as           heading level wrapped around the button: "h3" (default) or "h4"
 */
export interface AccordionRowProps {
  question: string;
  answer?: string;
  children?: React.ReactNode;
  defaultOpen?: boolean;
  as?: "h3" | "h4";
}

export default function AccordionRow({
  question,
  answer,
  children,
  defaultOpen = false,
  as: Heading = "h3",
}: AccordionRowProps) {
  const [open, setOpen] = useState(defaultOpen);
  const answerId = useId();
  return (
    <div className="border-b border-rule">
      <Heading>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={answerId}
          className="focus-ring group flex min-h-[4.5rem] w-full items-center justify-between gap-6 py-5 text-start"
        >
          <span className="text-[1.0625rem] font-semibold leading-snug text-ink sm:text-[1.1875rem]">
            {question}
          </span>
          <span
            className={`flex h-9 w-9 flex-none items-center justify-center rounded-full border ${
              open
                ? "border-signal text-signal-text"
                : "border-rule-strong text-ink-3 group-hover:border-ink-3 group-hover:text-ink"
            }`}
          >
            <Plus
              aria-hidden
              className={`ease-move h-4 w-4 [--ease-ms:300ms] ${open ? "rotate-45" : ""}`}
            />
          </span>
        </button>
      </Heading>
      <div
        id={answerId}
        className="ease-rows grid [--ease-ms:300ms]"
        style={{
          gridTemplateRows: open ? "1fr" : "0fr",
          visibility: open ? "visible" : "hidden",
        }}
      >
        <div className="overflow-hidden">
          {children ?? <p className="t-body max-w-[40rem] pb-7">{answer}</p>}
        </div>
      </div>
    </div>
  );
}
