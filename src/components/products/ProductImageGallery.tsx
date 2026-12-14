"use client";

/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from "react";

import {
  ImagePlus,
  ImageIcon,
  Trash2,
  UploadCloud,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import type {
  ProductImageAsset,
} from "@/types/product";

import {
  validateProductImage,
  MAX_PRODUCT_IMAGES,
} from "@/services/productService";

import ProductThumbnail from "./ProductThumbnail";

interface ProductImageGalleryProps {
  productName: string;
  images: ProductImageAsset[];

  canUpload: boolean;
  canRemove: boolean;

  busy: boolean;
  uploadProgress: number | null;
  uploadLabel: string;

  onUpload: (files: File[]) => Promise<void>;
  onRemove: (assetId: string) => Promise<void>;
}

export default function ProductImageGallery({
  productName,
  images,
  canUpload,
  canRemove,
  busy,
  uploadProgress,
  uploadLabel,
  onUpload,
  onRemove,
}: ProductImageGalleryProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [selectedAssetId, setSelectedAssetId] =
    useState<string | null>(null);

  const [localError, setLocalError] =
    useState<string | null>(null);

  const [failedSource, setFailedSource] =
    useState<string | null>(null);

  const selectedImage =
    images.find(
      (image) => image.assetId === selectedAssetId
    ) ?? images[0];

  const remainingSlots = Math.max(
    0,
    MAX_PRODUCT_IMAGES - images.length
  );

  const handleFiles = async (
    files: FileList | null
  ) => {
    if (!files || busy || !canUpload) {
      return;
    }

    setLocalError(null);

    const selectedFiles = Array.from(files);

    if (selectedFiles.length === 0) {
      return;
    }

    if (selectedFiles.length > remainingSlots) {
      setLocalError(
        `You can upload only ${remainingSlots} more image(s).`
      );

      return;
    }

    // Validate all selected files before uploading.
    for (const file of selectedFiles) {
      const error = validateProductImage(file);

      if (error) {
        setLocalError(`${file.name}: ${error}`);
        return;
      }
    }

    await onUpload(selectedFiles);
  };

  const handleRemove = async (
    assetId: string
  ) => {
    if (busy || !canRemove) {
      return;
    }

    const confirmed = window.confirm(
      "Remove this product image? This action cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    setLocalError(null);

    await onRemove(assetId);
  };

  return (
    <section className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm sm:p-6">
      {/* Section header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#292D29]">
            Product Images
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Manage your product image gallery.
          </p>
        </div>

        <span className="rounded-lg bg-[#F7F4EC] px-3 py-2 text-xs font-medium text-[#164E41]">
          {images.length}/{MAX_PRODUCT_IMAGES}
        </span>
      </div>

      {/* Main image preview */}
      <div className="mt-5 flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-[#E7E5DC] bg-[#F7F4EC]/60">
        {selectedImage &&
        failedSource !== selectedImage.secureUrl ? (
          <img
            key={selectedImage.assetId}
            src={selectedImage.secureUrl}
            alt={productName}
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain"
            onError={() =>
              setFailedSource(selectedImage.secureUrl)
            }
          />
        ) : (
          <div className="flex flex-col items-center gap-3 text-gray-400">
            <ImageIcon
              size={56}
              strokeWidth={1.2}
            />

            <p className="text-xs">
              No image available
            </p>
          </div>
        )}
      </div>

      {/* Gallery thumbnails */}
      <div className="mt-4 grid grid-cols-5 gap-2">
        {images.map((image, index) => (
          <button
            key={image.assetId}
            type="button"
            aria-label={`View product image ${index + 1}`}
            aria-pressed={
              selectedImage?.assetId === image.assetId
            }
            onClick={() =>
              setSelectedAssetId(image.assetId)
            }
            className={`overflow-hidden rounded-xl border-2 p-0.5 transition ${
              selectedImage?.assetId === image.assetId
                ? "border-[#164E41]"
                : "border-transparent hover:border-[#D9E5D5]"
            }`}
          >
            <ProductThumbnail
              src={image.secureUrl}
              alt={`${productName} image ${index + 1}`}
              className="!h-auto !w-full aspect-square"
            />
          </button>
        ))}

        {Array.from({
          length: remainingSlots,
        }).map((_, index) => (
          <button
            key={`empty-${index}`}
            type="button"
            disabled={!canUpload || busy}
            aria-label="Add product image"
            onClick={() =>
              inputRef.current?.click()
            }
            className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-[#D9E5D5] bg-[#F7F4EC]/50 text-gray-400 transition hover:border-[#164E41] hover:text-[#164E41] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus size={22} strokeWidth={1.5} />
          </button>
        ))}
      </div>

      {/* Selected image information */}
      {selectedImage && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F7F4EC]/60 p-3">
          <div>
            <p className="text-xs font-medium text-[#292D29]">
              {selectedImage.width} ×{" "}
              {selectedImage.height} px
            </p>

            <p className="mt-1 text-[11px] uppercase text-gray-500">
              {selectedImage.format} ·{" "}
              {(selectedImage.bytes / 1024).toFixed(1)} KB
            </p>
          </div>

          {canRemove && (
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void handleRemove(selectedImage.assetId)
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 size={15} />

              Remove
            </button>
          )}
        </div>
      )}

      {/* Upload controls */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={!canUpload || busy}
        className="hidden"
        onChange={(event) => {
          const files = event.target.files;

          void handleFiles(files);

          event.target.value = "";
        }}
      />

      {canUpload && remainingSlots > 0 && (
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#164E41]/40 bg-[#164E41]/5 px-4 py-4 text-sm font-medium text-[#164E41] transition hover:bg-[#164E41]/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <UploadCloud size={20} />

          Upload Product Images
        </button>
      )}

      {/* Upload progress */}
      {uploadProgress !== null && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-[#D9E5D5] bg-[#164E41]/5 p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#164E41]">
              <LoaderCircle
                size={16}
                className="animate-spin"
              />

              {uploadLabel}
            </div>

            <span className="text-xs font-semibold text-[#164E41]">
              {uploadProgress}%
            </span>
          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#D9E5D5]">
            <div
              className="h-full rounded-full bg-[#164E41] transition-all"
              style={{
                width: `${uploadProgress}%`,
              }}
            />
          </div>

          {uploadProgress === 100 && (
            <p className="mt-2 text-xs text-gray-500">
              Processing image and saving to cloud storage...
            </p>
          )}
        </div>
      )}

      {/* Client-side validation errors */}
      {localError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700"
        >
          <AlertCircle
            size={16}
            className="shrink-0"
          />

          {localError}
        </div>
      )}

      {/* Upload restrictions */}
      <p className="mt-4 text-[11px] leading-relaxed text-gray-500">
        JPEG, PNG or WebP. Maximum 5 MB per image
        and five images per product. Uploaded images
        are automatically optimized.
      </p>

      {!canUpload &&
        !canRemove &&
        remainingSlots > 0 && (
          <p className="mt-3 rounded-lg bg-[#F7F4EC] p-3 text-xs text-gray-500">
            Image management is unavailable in the
            current product or vendor state.
          </p>
        )}

      {images.length > 0 && (
        <p className="mt-3 text-[11px] text-gray-400">
          The first image is used as the main
          catalogue thumbnail.
        </p>
      )}
    </section>
  );
}