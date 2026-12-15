"use client";

import * as React from "react";
import Image, { type ImageProps } from "next/image";

interface SpiceImageProps extends Omit<ImageProps, "src"> {
  src: string;
  fallbackSrc?: string;
}

const DEFAULT_FALLBACK = "/images/spices/haldi.svg";

export function SpiceImage({
  src,
  fallbackSrc = DEFAULT_FALLBACK,
  alt,
  ...props
}: SpiceImageProps) {
  const [imgSrc, setImgSrc] = React.useState(src || fallbackSrc);

  React.useEffect(() => {
    setImgSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <Image
      {...props}
      src={imgSrc}
      alt={alt}
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
      }}
    />
  );
}
