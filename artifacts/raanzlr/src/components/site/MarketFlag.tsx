import React from "react";

/**
 * MarketFlag: a country flag for the market pages. It reads from the same
 * source as `components/FlagImage` (flagcdn.com, which renders the same on
 * every system, unlike flag emoji), and adds what the site asks of every
 * image: an intrinsic width and height, so nothing shifts while it loads.
 *
 * `className` sizes and frames the flag; give it a height and a width (the
 * picture always covers that box). A flag is never mirrored for Arabic.
 *
 * Props
 * - code       ISO 3166-1 alpha-2 country code, for example "SA", or "EU"
 * - alt        alt text; leave empty (default) when the market's name is
 *              written beside the flag
 * - className  classes for the image: its size, radius and border
 * - eager      load immediately instead of lazily (default false); for a
 *              flag in a hero
 */
export interface MarketFlagProps {
  code: string;
  alt?: string;
  className?: string;
  eager?: boolean;
}

export default function MarketFlag({ code, alt = "", className = "", eager = false }: MarketFlagProps) {
  const lower = code.toLowerCase();
  return (
    <img
      src={`https://flagcdn.com/w80/${lower}.png`}
      srcSet={`https://flagcdn.com/w160/${lower}.png 2x`}
      alt={alt}
      width={80}
      height={53}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`object-cover ${className}`}
    />
  );
}
