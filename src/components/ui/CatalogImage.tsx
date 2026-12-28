"use client";

import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { useState, type ReactNode, type SyntheticEvent } from "react";

type CatalogImageProps = {
  src?: string | null;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  compact?: boolean;
  fallbackIcon?: ReactNode;
};

export function CatalogImage({ src, alt, fill, width, height, sizes, compact = false, fallbackIcon }: CatalogImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageSrc = src?.trim();
  const showImage = imageSrc && /^(https?:\/\/|\/)/.test(imageSrc) && failedSrc !== imageSrc;

  if (!showImage) return (
    <span className={`catalog-image-placeholder${compact ? " catalog-image-placeholder--compact" : ""}`}
      role={alt ? "img" : undefined} aria-label={alt ? `${alt} image unavailable` : undefined} aria-hidden={!alt}>
      {fallbackIcon ?? <ImageIcon size={36} strokeWidth={1.3} aria-hidden="true" />}
      {!compact && <small>Image unavailable</small>}
    </span>
  );

  const handleError = () => setFailedSrc(imageSrc);
  const handleLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    if (event.currentTarget.naturalWidth < 2 || event.currentTarget.naturalHeight < 2) setFailedSrc(imageSrc);
  };

  return fill
    ? <Image src={imageSrc} alt={alt} fill sizes={sizes} unoptimized onError={handleError} onLoad={handleLoad} />
    : <Image src={imageSrc} alt={alt} width={width ?? 100} height={height ?? 100} sizes={sizes} unoptimized onError={handleError} onLoad={handleLoad} />;
}
