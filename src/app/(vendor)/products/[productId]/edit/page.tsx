"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import {
  useParams,
  useRouter,
} from "next/navigation";

import {
  Pencil,
  ArrowLeft,
  LoaderCircle,
  AlertCircle,
  ShieldAlert,
  RefreshCw,
} from "lucide-react";

import { useAuthStore } from "@/store/authStore";

import ProductForm from "@/components/products/ProductForm";

import ProductStatusBadge from "@/components/products/ProductStatusBadge";

import {
  getVendorProductById,
  updateVendorProduct,
  getVendorProductErrorMessage,
  isProductVersionConflict,
  isProductRequestCancelled,
} from "@/services/productService";

import {
  buildUpdateProductPayload,
} from "@/utils/productForm";

import type {
  ProductFormValues,
} from "@/utils/productForm";

import type {
  VendorProductDetailsResponse,
} from "@/types/product";

function EditProductContent({
  productId,
}: {
  productId: string;
}) {
  const router = useRouter();

  const detailsHref =
    `/products/${encodeURIComponent(productId)}`;

  const [data, setData] =
    useState<VendorProductDetailsResponse | null>(
      null
    );

  const [loading, setLoading] =
    useState(true);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [versionConflict, setVersionConflict] =
    useState(false);

  const [uncertainUpdate, setUncertainUpdate] =
    useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadProduct = async () => {
      setLoading(true);
      setError(null);
      setData(null);

      try {
        const result =
          await getVendorProductById(
            productId,
            controller.signal
          );

        if (!controller.signal.aborted) {
          setData(result);
          setVersionConflict(false);
          setUncertainUpdate(false);
        }

      } catch (error) {
        if (
          controller.signal.aborted ||
          isProductRequestCancelled(error)
        ) {
          return;
        }

        setError(
          getVendorProductErrorMessage(error)
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadProduct();

    return () => {
      controller.abort();
    };
  }, [productId, refreshKey]);

  const handleUpdate = async (
    values: ProductFormValues
  ) => {
    if (
      !data ||
      !data.permissions.canEditProduct ||
      busy ||
      versionConflict ||
      uncertainUpdate
    ) {
      return;
    }

    const payload =
      buildUpdateProductPayload(
        values,
        data.product
      );

    if (Object.keys(payload).length === 1) {
      router.replace(detailsHref);
      return;
    }

    setBusy(true);

    try {
      await updateVendorProduct(
        productId,
        payload
      );

      // Open the details page, which retrieves
      // fresh product information and permissions.
      router.replace(detailsHref);

    } catch (error) {
      if (isProductVersionConflict(error)) {
        setVersionConflict(true);
      } else {
        const status =
          typeof error === "object" &&
          error !== null &&
          "response" in error
            ? (
                error.response as
                  | { status?: number }
                  | undefined
              )?.status
            : undefined;

        if (
          status === undefined ||
          status >= 500 ||
          status === 408
        ) {
          setUncertainUpdate(true);
        }
      }

      throw error;

    } finally {
      setBusy(false);
    }
  };

  const reloadLatestProduct = () => {
    const confirmed = window.confirm(
      "Load the latest product information? Your unsaved changes will be discarded."
    );

    if (confirmed) {
      setRefreshKey((current) => current + 1);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {(loading ||
        error ||
        !data?.permissions.canEditProduct) && (
        <Link
          href={detailsHref}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#164E41]"
        >
          <ArrowLeft size={18} />

          Back to Product Details
        </Link>
      )}

      <section className="flex items-center justify-between gap-5 rounded-3xl bg-[#164E41] p-7 text-white sm:p-9">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#D9E5D5]">
            Product Management
          </p>

          <h1 className="mt-3 text-3xl font-semibold">
            Edit Product
          </h1>

          <p className="mt-2 break-words text-sm text-[#D9E5D5]">
            {data?.product.name ||
              "Update your product information."}
          </p>
        </div>

        <Pencil
          size={44}
          className="hidden shrink-0 sm:block"
          strokeWidth={1.5}
        />
      </section>

      {loading ? (
        <div
          role="status"
          className="flex items-center justify-center gap-3 rounded-2xl border border-[#E7E5DC] bg-white p-14 text-sm text-[#164E41]"
        >
          <LoaderCircle className="animate-spin" />

          Loading product information...
        </div>
      ) : error || !data ? (
        <div className="rounded-2xl border border-red-200 bg-white p-6">
          <AlertCircle
            size={28}
            className="text-red-500"
          />

          <p className="mt-3 text-sm text-red-700">
            {error || "Product not found."}
          </p>

          <button
            type="button"
            onClick={() =>
              setRefreshKey((current) => current + 1)
            }
            className="mt-4 rounded-xl bg-[#164E41] px-4 py-3 text-sm text-white"
          >
            Try Again
          </button>
        </div>
      ) : !data.permissions.canEditProduct ? (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <ShieldAlert
            size={28}
            className="text-amber-700"
          />

          <h2 className="mt-4 font-semibold text-amber-900">
            Product Editing Unavailable
          </h2>

          <p className="mt-2 text-sm text-amber-800">
            This product cannot be edited in its
            current approval, archive, restriction
            or vendor eligibility state.
          </p>

          <Link
            href={detailsHref}
            className="mt-4 inline-block text-sm font-semibold text-[#164E41]"
          >
            View Product Details
          </Link>
        </section>
      ) : (
        <>
          <section className="rounded-2xl border border-[#E7E5DC] bg-white p-5">
            <p className="text-xs text-gray-500">
              Current Product Status
            </p>

            <ProductStatusBadge
              status={data.product.approvalStatus}
              isActive={data.product.isActive}
              isArchived={data.product.isArchived}
              isAdminRestricted={
                data.product.isAdminRestricted
              }
              showPublication
              className="mt-3"
            />

            <p className="mt-3 text-xs text-gray-500">
              SKU: {data.product.sku}
            </p>
          </section>

          {(versionConflict ||
            uncertainUpdate) && (
            <div
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 p-5"
            >
              <h3 className="text-sm font-semibold text-amber-900">
                {versionConflict
                  ? "Product Version Conflict"
                  : "Update Result Unconfirmed"}
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-amber-800">
                {versionConflict
                  ? "This product has changed since you opened the form. Your unsaved values are preserved below."
                  : "The server update could not be confirmed. Review the latest product information before saving again."}
              </p>

              <p className="mt-2 text-xs text-amber-800">
                Copy any important unsaved values
                before reloading.
              </p>

              <button
                type="button"
                disabled={busy}
                onClick={reloadLatestProduct}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-3 text-xs font-semibold text-amber-900"
              >
                <RefreshCw size={16} />

                Load Latest Product
              </button>
            </div>
          )}

          <ProductForm
            key={`${data.product._id}-${data.product.__v}-${refreshKey}`}
            mode="edit"
            product={data.product}
            busy={busy}
            disabled={
              versionConflict || uncertainUpdate
            }
            onSubmit={handleUpdate}
            onCancel={() =>
              router.push(detailsHref)
            }
          />
        </>
      )}
    </div>
  );
}

export default function EditProductPage() {
  const params = useParams<{
    productId: string;
  }>();

  const user = useAuthStore(
    (state) => state.user
  );

  return (
    <EditProductContent
      key={`${user?.id ?? "vendor"}-${params.productId}`}
      productId={params.productId}
    />
  );
}