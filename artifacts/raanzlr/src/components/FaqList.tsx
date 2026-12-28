import React from "react";
import TextLink, { type PageLink } from "./TextLink";

interface FaqListProps {
  items: { q: string; a: string; links?: PageLink[] }[];
  /** Label above the source links, such as "Read more:". */
  sourceLabel: string;
}

/** Questions with open answers: nothing sits behind a click. */
export default function FaqList({ items, sourceLabel }: FaqListProps) {
  return (
    <div className="divide-y divide-foreground/10 border-y border-foreground/10">
      {items.map((item) => (
        <div key={item.q} className="grid gap-x-10 gap-y-3 py-7 md:grid-cols-12">
          <h3 className="font-display text-lg font-semibold leading-snug text-foreground md:col-span-4">{item.q}</h3>
          <div className="md:col-span-8">
            <p className="text-foreground/70 leading-relaxed">{item.a}</p>
            {item.links && (
              <>
                <p className="mt-3 text-sm text-foreground/70">{sourceLabel}</p>
                <ul className="mt-1 space-y-1 text-sm leading-relaxed">
                  {item.links.map((link) => (
                    <li key={link.href}>
                      <TextLink link={link} />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
