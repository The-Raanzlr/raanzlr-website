import React from "react";
import { ExternalLink } from "lucide-react";
import { Link } from "./LocalizedLink";

export interface PageLink {
  label: string;
  /** Locale-less path for our own pages, full URL for official sources. */
  href: string;
}

/** One of our own pages, or an official source that opens in a new tab. */
export default function TextLink({ link }: { link: PageLink }) {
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
