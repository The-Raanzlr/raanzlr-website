import React from "react";
import Schematic, { type SchematicSpec } from "../home/Schematic";
import RevealImage, { type RevealImageProps } from "./RevealImage";

/**
 * SchematicPicture: a picture for atmosphere with a drawing on top. The
 * picture wipes in and drifts like any RevealImage; a scrim quiets it; then
 * the schematic draws itself over it (nodes settle, wires draw, a dash runs
 * each wire a few times and stops). It is a dark island in both themes.
 *
 * The drawing is mounted only once the frame has scrolled into view, so its
 * entrance is seen, and it is not in the prerendered HTML (it is decorative
 * and aria-hidden; the text beside it carries the meaning).
 *
 * Props
 * - src        picture src
 * - spec       the schematic to draw (see serviceSchematics.ts for the ones
 *              that already exist, or write a SchematicSpec)
 * - flip       mirror the drawing for right-to-left reading (pass `isAr`)
 * - className  classes for the frame box: width, aspect ratio, margins
 *              (default "aspect-[1.272/1] w-full")
 * - from       edge the picture wipes in from (see RevealImage)
 * - position   CSS object-position for the picture
 * - children   anything else to lay over the picture, above the scrim
 */
export interface SchematicPictureProps {
  src: string;
  spec: SchematicSpec;
  flip?: boolean;
  className?: string;
  from?: RevealImageProps["from"];
  position?: string;
  children?: React.ReactNode;
}

export default function SchematicPicture({
  src,
  spec,
  flip = false,
  className = "aspect-[1.272/1] w-full",
  from = "bottom",
  position,
  children,
}: SchematicPictureProps) {
  return (
    <RevealImage src={src} dark from={from} position={position} className={className}>
      {(seen) => (
        <>
          <div className="absolute inset-0 bg-canvas/65" />
          <div className="absolute inset-0 flex items-center justify-center p-[5.6%]">
            {seen ? <Schematic spec={spec} flip={flip} delay={0.6} className="h-full w-full" /> : null}
          </div>
          {children}
        </>
      )}
    </RevealImage>
  );
}
