"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import Link from "next/link";

import { useParams } from "next/navigation";

import {
  ArrowLeft,
  RefreshCw,
  Package,
  Pencil,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
  Tag,
  CalendarDays,
  Layers3,
  IndianRupee,
  X,
} from "lucide-react";

import { useAuthStore } from "@/store/authStore";

import ProductStatusBadge from "@/components/products/ProductStatusBadge";
import ProductImageGallery from "@/components/products/ProductImageGallery";
import ProductInventoryEditor from "@/components/products/ProductInventoryEditor";
import ProductLifecycle from "@/components/products/ProductLifecycle";

import {
  getVendorProductById,
  updateVendorProduct,
  updateVendorProductStock,
  archiveVendorProduct,

  submitVendorProduct,
  publishVendorProduct,
  unpublishVendorProduct,

  uploadVendorProductImage,
  removeVendorProductImage,
  getVendorProductErrorMessage,
  isProductRequestCancelled,
  isProductVersionConflict,
} from "@/services/productService";

import type {
  VendorProductDetailsResponse,
} from "@/types/product";

import {
  formatProductCategory,
  formatProductPrice,
  formatProductDate,
  getProductDiscountPercentage,
} from "@/utils/product";

interface Notification {
  type: "success" | "error" | "warning";
  message: string;
}
type ProductLifecycleAction =
  | "submit"
  | "publish"
  | "unpublish";

const sectionClass =
  "rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm sm:p-6";

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#164E41] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#123D33] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7E5DC] bg-white px-4 py-3 text-sm font-medium text-[#292D29] transition hover:border-[#164E41] disabled:cursor-not-allowed disabled:opacity-50";

// -----------------------------------------
// Loading skeleton.
// -----------------------------------------
function ProductDetailsSkeleton() {
  return (
    <div
      aria-busy="true"
      className="animate-pulse space-y-5"
    >
      <div className="h-8 w-48 rounded-lg bg-[#E7E5DC]" />

      <div className="h-36 rounded-2xl bg-[#E7E5DC]" />

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="aspect-square rounded-2xl bg-[#E7E5DC]" />

        <div className="space-y-5">
          <div className="h-64 rounded-2xl bg-[#E7E5DC]" />

          <div className="h-56 rounded-2xl bg-[#E7E5DC]" />
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------
// Main product details content.
// -----------------------------------------
function ProductDetailsContent({
  productId,
}: {
  productId: string;
}) {
  const [data, setData] =
    useState<VendorProductDetailsResponse | null>(
      null
    );

  const [isLoading, setIsLoading] =
    useState(true);

  const [isMutating, setIsMutating] =
    useState(false);

  const [loadError, setLoadError] =
    useState<string | null>(null);

  const [notification, setNotification] =
    useState<Notification | null>(null);

  const [uploadProgress, setUploadProgress] =
    useState<number | null>(null);

  const [uploadLabel, setUploadLabel] =
    useState("");

  // Used to prevent overlapping mutations.
  const operationLock = useRef(false);

  const mountedRef = useRef(false);

  const requestRef =
    useRef<AbortController | null>(null);

  // Used to trigger manual refreshes.
  const [refreshKey, setRefreshKey] =
    useState(0);

  // Retrieve authoritative product details.
  useEffect(() => {
    mountedRef.current = true;

    const controller = new AbortController();

    requestRef.current = controller;

    const loadProduct = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const result =
          await getVendorProductById(
            productId,
            controller.signal
          );

        if (!controller.signal.aborted) {
          setData(result);
        }

      } catch (error) {
        if (
          controller.signal.aborted ||
          isProductRequestCancelled(error)
        ) {
          return;
        }

        setData(null);

        setLoadError(
          getVendorProductErrorMessage(
            error,
            "Unable to retrieve product details."
          )
        );

      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void loadProduct();

    return () => {
      mountedRef.current = false;

      controller.abort();

      requestRef.current?.abort();
    };
  }, [productId, refreshKey]);

  // Reload permissions and version after mutation.
  const reloadProduct = async (): Promise<boolean> => {
    if (!mountedRef.current) {
      return false;
    }

    const controller = new AbortController();

    requestRef.current?.abort();

    requestRef.current = controller;

    try {
      const result =
        await getVendorProductById(
          productId,
          controller.signal
        );

      if (
        mountedRef.current &&
        !controller.signal.aborted
      ) {
        setData(result);
        setLoadError(null);

        return true;
      }

    } catch (error) {
      if (
        mountedRef.current &&
        !controller.signal.aborted
      ) {
        // Do not allow further mutations using
        // outdated product data.
        setData(null);

        setLoadError(
          getVendorProductErrorMessage(
            error,
            "Unable to refresh product information."
          )
        );
      }
    }

    return false;
  };

  // Shared mutation handler.
  //
  // Only one product mutation is permitted at
  // a time, including multi-image uploads.
  const executeMutation = async (
    operation: () => Promise<Notification>
  ) => {
    if (
      operationLock.current ||
      isLoading ||
      !data
    ) {
      return;
    }

    operationLock.current = true;

    setIsMutating(true);
    setNotification(null);

    let result: Notification;

    try {
      result = await operation();

    } catch (error) {
      result = {
        type: "error",

        message: isProductVersionConflict(error)
          ? "This product was modified elsewhere. Review the refreshed information before trying again."
          : getVendorProductErrorMessage(error),
      };
    }

    try {
      // Refresh even after failure because a
      // network error does not guarantee that
      // the server rejected the operation.
      if (mountedRef.current) {
        const refreshed = await reloadProduct();

        if (mountedRef.current) {
          setNotification(
            refreshed
              ? result
              : {
                  type: "warning",
                  message:
                    result.message +
                    " Product information could not be refreshed. Refresh before making further changes.",
                }
          );
        }
      }

    } finally {
      operationLock.current = false;

      if (mountedRef.current) {
        setIsMutating(false);
        setUploadProgress(null);
        setUploadLabel("");
      }
    }
  };

  // -----------------------------------------
  // Inventory update.
  // -----------------------------------------
  const handleStockUpdate = async (
    stock: number
  ) => {
    if (
      !data ||
      !data.permissions.canUpdateStock
    ) {
      return;
    }

    await executeMutation(async () => {
      const result =
        await updateVendorProductStock(
          productId,
          {
            version: data.product.__v,
            stock,
          }
        );

      return {
        type: "success",
        message: result.message,
      };
    });
  };

  // -----------------------------------------
  // Sequential image uploads.
  // -----------------------------------------
  const handleImageUpload = async (
    files: File[]
  ) => {
    if (
      !data ||
      !data.permissions.canUploadImage ||
      files.length === 0 ||
      files.length >
        data.imageInformation.remainingSlots
    ) {
      return;
    }

    await executeMutation(async () => {
      let completed = 0;

      try {
        for (let index = 0; index < files.length; index++) {
          if (!mountedRef.current) {
            break;
          }

          setUploadLabel(
            `Uploading image ${index + 1} of ${files.length}`
          );

          setUploadProgress(0);

          await uploadVendorProductImage(
            productId,
            files[index],
            {
              onProgress: (percentage) => {
                if (mountedRef.current) {
                  setUploadProgress(percentage);
                }
              },
            }
          );

          completed++;
        }

        return {
          type: "success",

          message:
            `${completed} of ${files.length} image(s) uploaded successfully.`,
        };

      } catch (error) {
        // Preserve images that were successfully
        // uploaded before a later image failed.
        return {
          type: "error",

          message:
            `${completed} of ${files.length} image(s) confirmed uploaded. ` +
            getVendorProductErrorMessage(error) +
            " Review the refreshed gallery before retrying.",
        };
      }
    });
  };

  // -----------------------------------------
  // Remove image.
  // -----------------------------------------
  const handleImageRemove = async (
    assetId: string
  ) => {
    if (
      !data ||
      !data.permissions.canRemoveImage
    ) {
      return;
    }

    await executeMutation(async () => {
      const result =
        await removeVendorProductImage(
          productId,
          assetId
        );

      return {
        type: result.cleanupPending
          ? "warning"
          : "success",

        message: result.message,
      };
    });
  };

  // -----------------------------------------
  // Return approved/rejected product to draft.
  // -----------------------------------------
  const handleReturnToDraft = async () => {
    if (
      !data ||
      !data.permissions.canReturnToDraft
    ) {
      return;
    }

    await executeMutation(async () => {
      const result =
        await updateVendorProduct(
          productId,
          {
            version: data.product.__v,
            returnToDraft: true,
          }
        );

      return {
        type: "success",
        message: result.message,
      };
    });
  };

  // -----------------------------------------
// Submit, publish and unpublish product.
// -----------------------------------------
const handleLifecycleAction = async (
  action: ProductLifecycleAction
) => {
  if (
    !data ||
    operationLock.current ||
    isLoading
  ) {
    return;
  }

  // Verify permissions returned by the backend.
  const allowedActions = {
    submit: data.permissions.canSubmitForReview,
    publish: data.permissions.canPublish,
    unpublish: data.permissions.canUnpublish,
  };

  if (allowedActions[action] !== true) {
    return;
  }

  // Use the existing shared mutation handler.
  await executeMutation(async () => {
    const payload = {
      version: data.product.__v,
    };

    const actionHandlers = {
      submit: submitVendorProduct,
      publish: publishVendorProduct,
      unpublish: unpublishVendorProduct,
    };

    const result = await actionHandlers[action](
      productId,
      payload
    );

    return {
      type: "success",
      message: result.message,
    };
  });
};

  // -----------------------------------------
  // Archive product.
  // -----------------------------------------
  const handleArchive = async () => {
    if (
      !data ||
      !data.permissions.canArchiveProduct
    ) {
      return;
    }

    await executeMutation(async () => {
      const result =
        await archiveVendorProduct(
          productId,
          {
            version: data.product.__v,
          }
        );

      return {
        type: "success",
        message: result.message,
      };
    });
  };

  // -----------------------------------------
  // Loading state.
  // -----------------------------------------
  if (isLoading) {
    return <ProductDetailsSkeleton />;
  }

  // -----------------------------------------
  // Error state.
  // -----------------------------------------
  if (loadError || !data) {
    return (
      <div className="space-y-5">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#164E41]"
        >
          <ArrowLeft size={18} />

          Back to Products
        </Link>

        <section className={`${sectionClass} py-16 text-center`}>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertCircle size={32} />
          </div>

          <h1 className="mt-5 text-xl font-semibold text-[#292D29]">
            Unable to Load Product
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm text-gray-500">
            {loadError ||
              "Product information is unavailable."}
          </p>

          {notification && (
            <p className="mx-auto mt-3 max-w-md text-xs text-amber-700">
              {notification.message}
            </p>
          )}

          <button
            type="button"
            disabled={isMutating}
            onClick={() =>
              setRefreshKey((current) => current + 1)
            }
            className={`${primaryButtonClass} mt-6`}
          >
            <RefreshCw size={17} />

            Try Again
          </button>
        </section>
      </div>
    );
  }

  const {
    product,
    permissions,
    inventory,
    lifecycle,
  } = data;

  const discount = getProductDiscountPercentage(
    product.price,
    product.compareAtPrice
  );

  const busy = isLoading || isMutating;

  const productInformation = [
    {
      label: "Product SKU",
      value: product.sku,
      icon: Tag,
    },
    {
      label: "Category",
      value: formatProductCategory(product.category),
      icon: Layers3,
    },
    {
      label: "Created On",
      value: formatProductDate(product.createdAt),
      icon: CalendarDays,
    },
    {
      label: "Last Updated",
      value: formatProductDate(product.updatedAt, true),
      icon: RefreshCw,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Navigation and actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#164E41]"
        >
          <ArrowLeft size={18} />

          Back to Products
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              setRefreshKey((current) => current + 1)
            }
            className={secondaryButtonClass}
          >
            <RefreshCw
              size={16}
              className={
                busy ? "animate-spin" : ""
              }
            />

            Refresh
          </button>

          {permissions.canEditProduct && !busy ? (
            <Link
              href={`/products/${encodeURIComponent(productId)}/edit`}
              className={primaryButtonClass}
            >
              <Pencil size={16} />

              Edit Product
            </Link>
          ) : (
            <button
              type="button"
              disabled
              title="Product editing is currently unavailable"
              className={primaryButtonClass}
            >
              <Pencil size={16} />

              Edit Product
            </button>
          )}
        </div>
      </div>

      {/* Product heading */}
      <section className="relative overflow-hidden rounded-3xl bg-[#164E41] p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full border border-white/10" />

        <div className="relative flex items-center justify-between gap-5">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#D9E5D5]">
              Product Management
            </p>

            <h1 className="mt-3 break-words text-2xl font-semibold tracking-tight sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-2 text-sm text-[#D9E5D5]">
              SKU: {product.sku} ·{" "}
              {formatProductCategory(product.category)}
            </p>
          </div>

          <div className="hidden rounded-2xl border border-white/15 bg-white/5 p-5 sm:block">
            <Package
              size={44}
              strokeWidth={1.4}
            />
          </div>
        </div>
      </section>

      {/* Global operation notification */}
      {notification && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-xl border p-4 ${
            notification.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : notification.type === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-800"
                : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle2
              size={19}
              className="shrink-0"
            />
          ) : (
            <AlertCircle
              size={19}
              className="shrink-0"
            />
          )}

          <p className="flex-1 text-sm leading-relaxed">
            {notification.message}
          </p>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotification(null)}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Operation in progress */}
      {isMutating && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[#D9E5D5] bg-[#164E41]/5 p-3 text-xs font-medium text-[#164E41]"
        >
          <LoaderCircle
            size={17}
            className="animate-spin"
          />

          Updating product information...
        </div>
      )}

      {/* Vendor selling restriction */}
      {!permissions.canSell && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <ShieldAlert
            size={22}
            className="shrink-0 text-amber-700"
          />

          <div>
            <h2 className="text-sm font-semibold text-amber-900">
              Restricted Selling Access
            </h2>

            <p className="mt-2 text-xs leading-relaxed text-amber-800">
              Your current selling eligibility
              restricts product modifications and publication.
              You can still view your product information
              and withdraw published products when permitted.
            </p>

            <Link
              href="/business-profile"
              className="mt-3 inline-block text-xs font-semibold text-amber-900"
            >
              View Business Profile
            </Link>
          </div>
        </div>
      )}

      {/* Product details layout */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        {/* Left column */}
        <div className="min-w-0 space-y-6">
          <ProductImageGallery
            productName={product.name}
            images={product.imageAssets}
            canUpload={permissions.canUploadImage}
            canRemove={permissions.canRemoveImage}
            busy={busy}
            uploadProgress={uploadProgress}
            uploadLabel={uploadLabel}
            onUpload={handleImageUpload}
            onRemove={handleImageRemove}
          />

          <ProductLifecycle
            data={data}
            busy={busy}

            onSubmitForReview={() =>
              handleLifecycleAction("submit")
            }

            onPublish={() =>
              handleLifecycleAction("publish")
            }

            onUnpublish={() =>
              handleLifecycleAction("unpublish")
            }

            onReturnToDraft={handleReturnToDraft}
            onArchive={handleArchive}
          />
        </div>

        {/* Right column */}
        <div className="min-w-0 space-y-6">
          {/* Product overview */}
          <section className={sectionClass}>
            <h2 className="text-lg font-semibold text-[#292D29]">
              Product Information
            </h2>

            <ProductStatusBadge
              status={product.approvalStatus}
              isActive={product.isActive}
              isArchived={product.isArchived}
              isAdminRestricted={
                product.isAdminRestricted
              }
              showPublication
              className="mt-4"
            />

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {productInformation.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="rounded-xl border border-[#E7E5DC] bg-[#F7F4EC]/40 p-4"
                  >
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Icon size={15} />

                      {item.label}
                    </div>

                    <p className="mt-2 break-words text-sm font-medium text-[#292D29]">
                      {item.value || "—"}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 border-t border-[#E7E5DC] pt-5">
              <h3 className="text-sm font-semibold text-[#292D29]">
                Product Description
              </h3>

              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-600">
                {product.description ||
                  "No description provided."}
              </p>
            </div>

            <div className="mt-5 border-t border-[#E7E5DC] pt-5">
              <p className="text-xs text-gray-500">
                Product Slug
              </p>

              <p className="mt-2 break-all rounded-lg bg-[#F7F4EC] p-3 font-mono text-xs text-[#164E41]">
                {product.slug}
              </p>
            </div>
          </section>

          {/* Pricing */}
          <section className={sectionClass}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#292D29]">
                  Product Pricing
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Current product pricing information.
                </p>
              </div>

              <div className="rounded-xl bg-[#164E41]/10 p-3 text-[#164E41]">
                <IndianRupee size={22} />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#D9E5D5] bg-[#164E41]/5 p-5">
                <p className="text-xs text-gray-500">
                  Selling Price
                </p>

                <p className="mt-3 text-3xl font-semibold text-[#164E41]">
                  {formatProductPrice(product.price)}
                </p>
              </div>

              <div className="rounded-xl border border-[#E7E5DC] bg-[#F7F4EC]/60 p-5">
                <p className="text-xs text-gray-500">
                  Comparison Price
                </p>

                <p className="mt-3 text-2xl font-semibold text-gray-500">
                  {formatProductPrice(
                    product.compareAtPrice
                  )}
                </p>

                {discount > 0 && (
                  <span className="mt-3 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                    {discount}% Discount
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Inventory */}
          <ProductInventoryEditor
            key={`${product._id}-${product.__v}`}
            stock={product.stock}
            lowStockThreshold={
              inventory.lowStockThreshold
            }
            canUpdate={permissions.canUpdateStock}
            busy={busy}
            onSave={handleStockUpdate}
          />

          {/* Additional product metadata */}
          <section className={sectionClass}>
            <h2 className="text-lg font-semibold text-[#292D29]">
              Additional Information
            </h2>

            <div className="mt-4 divide-y divide-[#E7E5DC]">
              {[
                {
                  label: "Ownership",
                  value: "Vendor Product",
                },
                {
                  label: "Featured",
                  value: product.isFeatured
                    ? "Yes"
                    : "No",
                },
                {
                  label: "Publication",
                  value: lifecycle.isPublished
                    ? "Published"
                    : "Unpublished",
                },
                {
                  label: "Total Images",
                  value: String(
                    data.imageInformation.totalImages
                  ),
                },
                {
                  label: "Product Version",
                  value: String(product.__v),
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <span className="text-xs text-gray-500">
                    {item.label}
                  </span>

                  <span className="text-sm font-medium text-[#292D29]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------
// Page entry point.
// -----------------------------------------
export default function VendorProductDetailsPage() {
  const params = useParams<{
    productId: string;
  }>();

  const user = useAuthStore(
    (state) => state.user
  );

  return (
    <ProductDetailsContent
      key={`${user?.id ?? "vendor"}-${params.productId}`}
      productId={params.productId}
    />
  );
}