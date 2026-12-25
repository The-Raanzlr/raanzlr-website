import React from "react";
import { coverImage } from "../lib/coverImage";

interface CoverImageProps {
  url: string;
  alt: string;
  /** CSS width of the image per breakpoint, so phones fetch the small file. */
  sizes: string;
  className?: string;
  /** Set on the one image that is visible when the page opens. */
  priority?: boolean;
}

/** An article cover at a sensible size, falling back to the original file. */
export default function CoverImage({ url, alt, sizes, className, priority = false }: CoverImageProps) {
  const { src, srcSet } = coverImage(url);
  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.srcset) return;
        img.removeAttribute("srcset");
        img.src = url;
      }}
    />
  );
}
