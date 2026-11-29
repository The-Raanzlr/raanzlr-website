import React, { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

/**
 * PinnedSequence: one pinned stage, a sequence of panels scrolling past it.
 * The pattern from the home page's "Why teams choose us" section, as a
 * reusable layout for any content that is a sequence: steps of a process, a
 * short list of services, stages of a project.
 *
 * On wide screens (64rem and up) the stage column sticks to the middle of
 * the screen while the panels scroll by on the other side; the panel that
 * crosses the centre line is the active one, the others dim. Below 64rem
 * nothing pins: the stage column is not shown and the panels are an ordinary
 * list, so put a picture or drawing inside each panel for narrow screens
 * (hide it from 64rem up with `lg:hidden`).
 *
 * The pin is plain CSS (`position: sticky`), so the prerendered page and a
 * page without scripts show the full list. Nothing here animates by itself;
 * the stage decides what happens when `active` changes (PictureStage wipes
 * its pictures and replays its drawing).
 *
 *   <PinnedSequence
 *     items={steps}
 *     stage={(active) => <PictureStage pictures={[image]} active={active} total={steps.length} />}
 *   >
 *     {(step, i, active) => (<><h3 className="t-title">{step.title}</h3><p className="t-body mt-fib-13">{step.desc}</p></>)}
 *   </PinnedSequence>
 *
 * Props
 * - items           the sequence
 * - stage           (active) => node. Rendered once, inside the pinned column
 * - children        (item, index, active) => node. The content of one panel
 * - stageSide       which side the stage sits on, in reading direction:
 *                   "start" (default) or "end"
 * - ordered         render the panels as <ol> (default) or <ul>
 * - itemKey         (item, index) => React key (default: the index)
 * - panelClassName  extra classes for every panel <li>, for example a
 *                   different minimum height (`lg:min-h-[61.8svh]`)
 * - className       classes for the whole block
 */
export interface PinnedSequenceProps<T> {
  items: readonly T[];
  stage: (active: number) => React.ReactNode;
  children: (item: T, index: number, active: boolean) => React.ReactNode;
  stageSide?: "start" | "end";
  ordered?: boolean;
  itemKey?: (item: T, index: number) => React.Key;
  panelClassName?: string;
  className?: string;
}

function Panel({
  index,
  active,
  onActive,
  className,
  children,
}: {
  index: number;
  active: boolean;
  onActive: (i: number) => void;
  className: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  // A thin band across the middle of the screen: whichever panel crosses it
  // is the one the stage shows.
  const centred = useInView(ref, { margin: "-48% 0px -48% 0px" });
  useEffect(() => {
    if (centred) onActive(index);
  }, [centred, index, onActive]);

  return (
    <li
      ref={ref}
      className={`ease-fade flex flex-col justify-center py-fib-34 lg:py-0 lg:focus-within:opacity-100 ${
        active ? "lg:opacity-100" : "lg:opacity-40"
      } ${className}`}
    >
      {children}
    </li>
  );
}

export default function PinnedSequence<T>({
  items,
  stage,
  children,
  stageSide = "start",
  ordered = true,
  itemKey,
  panelClassName = "lg:min-h-[61.8svh]",
  className = "",
}: PinnedSequenceProps<T>) {
  const [active, setActive] = useState(0);
  const List = ordered ? "ol" : "ul";
  const atEnd = stageSide === "end";

  return (
    <div className={`lg:grid lg:grid-cols-13 lg:gap-x-fib-34 ${className}`}>
      {/* The pin: a full-screen-tall column that sticks, with the stage
          centred in it, so the stage sits mid-screen at any viewport. */}
      <div
        className={`hidden lg:row-start-1 lg:block ${
          atEnd ? "lg:col-span-8 lg:col-start-6" : "lg:col-span-8 lg:col-start-1"
        }`}
      >
        <div className="sticky top-0 flex h-[100svh] items-center">
          <div className="w-full">{stage(active)}</div>
        </div>
      </div>

      <List
        className={`divide-y divide-rule lg:row-start-1 lg:divide-y-0 lg:py-[14.6svh] ${
          atEnd ? "lg:col-span-5 lg:col-start-1" : "lg:col-span-5 lg:col-start-9"
        }`}
      >
        {items.map((item, i) => (
          <Panel
            key={itemKey ? itemKey(item, i) : i}
            index={i}
            active={i === active}
            onActive={setActive}
            className={panelClassName}
          >
            {children(item, i, i === active)}
          </Panel>
        ))}
      </List>
    </div>
  );
}
