"use client";

/* eslint-disable @next/next/no-img-element */

import { useState } from "react";

import { Package } from "lucide-react";

interface ProductThumbnailProps {
  src?: string | null;
  alt: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeClasses = {
  sm: "h-10 w-10",
  md: "h-14 w-14",
  lg: "h-20 w-20",
  xl: "h-28 w-28",
};

const iconSizes = {
  sm: 18,
  md: 24,
  lg: 32,
  xl: 40,
};

// Only allow managed Cloudinary image URLs.
const isValidProductImageUrl = (
  src?: string | null
): boolean => {
  if (!src) {
    return false;
  }

  try {
    const url = new URL(src);

    return (
      url.protocol === "https:" &&
      url.hostname === "res.cloudinary.com" &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
};

export default function ProductThumbnail({
  src,
  alt,
  size = "md",
  className = "",
}: ProductThumbnailProps) {
  const [failedSource, setFailedSource] =
    useState<string | null>(null);

  const showImage =
    isValidProductImageUrl(src) &&
    failedSource !== src;

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E7E5DC] bg-[#F7F4EC] ${sizeClasses[size]} ${className}`}
    >
      {showImage && src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
          onError={() => setFailedSource(src)}
        />
      ) : (
        <div
          role="img"
          aria-label={`${alt} — no image available`}
          className="flex h-full w-full items-center justify-center bg-[#D9E5D5]/60 text-[#164E41]"
        >
          <Package
            size={iconSizes[size]}
            strokeWidth={1.5}
          />
        </div>
      )}
    </div>
  );
}