"use client";

import {
  useEffect,
  useState,
  useRef,
} from "react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  ArrowLeft,
  PackagePlus,
  LoaderCircle,
  ShieldAlert,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { useAuthStore } from "@/store/authStore";

import ProductForm from "@/components/products/ProductForm";

import {
  getVendorProducts,
  createVendorProduct,
  uploadVendorProductImage,
  getVendorProductErrorMessage,
  isProductRequestCancelled,
} from "@/services/productService";

import {
  buildCreateProductPayload,
} from "@/utils/productForm";

import type {
  ProductFormValues,
} from "@/utils/productForm";

interface CreationResult {
  productId: string;
  uploadedImages: number;
  totalImages: number;
  warning?: string;
}

function CreateProductContent() {
  const router = useRouter();

  const [canCreate, setCanCreate] =
    useState(false);

  const [isLoading, setIsLoading] =
    useState(true);

  const [loadError, setLoadError] =
    useState<string | null>(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [busy, setBusy] =
    useState(false);

  const [progressMessage, setProgressMessage] =
    useState("");

  const [creationResult, setCreationResult] =
    useState<CreationResult | null>(null);

  const [uncertainCreation, setUncertainCreation] =
    useState(false);

  const mountedRef = useRef(false);

  const creationLock = useRef(false);

  // Verify product creation permission.
  useEffect(() => {
    mountedRef.current = true;

    const controller = new AbortController();

    const checkPermissions = async () => {
      setIsLoading(true);
      setCanCreate(false);
      setLoadError(null);

      try {
        const result =
          await getVendorProducts(
            { page: 1, limit: 1 },
            controller.signal
          );

        if (!controller.signal.aborted) {
          setCanCreate(
            result.permissions.canCreateProduct
          );
        }

      } catch (error) {
        if (
          controller.signal.aborted ||
          isProductRequestCancelled(error)
        ) {
          return;
        }

        setLoadError(
          getVendorProductErrorMessage(error)
        );

      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void checkPermissions();

    return () => {
      mountedRef.current = false;
      controller.abort();
    };
  }, [refreshKey]);

  const handleCreate = async (
    values: ProductFormValues,
    images: File[]
  ) => {
    if (
      !canCreate ||
      creationLock.current ||
      creationResult ||
      uncertainCreation
    ) {
      return;
    }

    creationLock.current = true;

    setBusy(true);

    setProgressMessage(
      "Creating product draft..."
    );

    try {
      // Step 1: Create the product.
      const payload =
        buildCreateProductPayload(values);

      const result =
        await createVendorProduct(payload);

      const productId = result.product._id;

      if (!mountedRef.current) {
        return;
      }

      // Step 2: Upload selected images.
      let uploadedImages = 0;

      let warning: string | undefined;

      for (let index = 0; index < images.length; index++) {
        if (!mountedRef.current) {
          return;
        }

        try {
          setProgressMessage(
            `Uploading image ${index + 1} of ${images.length}...`
          );

          await uploadVendorProductImage(
            productId,
            images[index],
            {
              onProgress: (percentage) => {
                if (!mountedRef.current) {
                  return;
                }

                setProgressMessage(
                  percentage === 100
                    ? `Processing image ${index + 1}...`
                    : `Uploading image ${index + 1} of ${images.length}: ${percentage}%`
                );
              },
            }
          );

          uploadedImages++;

        } catch (error) {
          warning =
            getVendorProductErrorMessage(error) +
            " Review the saved product gallery before uploading the remaining images.";

          break;
        }
      }

      if (!mountedRef.current) {
        return;
      }

      // Step 3: Display the confirmed result.
      // Unmounting the form prevents accidental
      // duplicate product creation.
      setCreationResult({
        productId,
        uploadedImages,
        totalImages: images.length,
        warning,
      });

    } catch (error) {
      // A failed network response does not always
      // mean that product creation failed.
      const responseStatus =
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
        responseStatus === undefined ||
        responseStatus >= 500 ||
        responseStatus === 408
      ) {
        setUncertainCreation(true);
      }

      // Let the shared form display backend errors.
      throw error;

    } finally {
      creationLock.current = false;

      if (mountedRef.current) {
        setBusy(false);
        setProgressMessage("");
      }
    }
  };

  const productDetailsHref = creationResult
    ? `/products/${encodeURIComponent(
        creationResult.productId
      )}`
    : "/products";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href="/products"
        onClick={(event) => {
          // Cancel through the form to retain
          // unsaved-change confirmation.
          if (
            busy ||
            (!creationResult &&
              canCreate &&
              !uncertainCreation)
          ) {
            event.preventDefault();
          }
        }}
        className={`inline-flex items-center gap-2 text-sm font-medium text-[#164E41] ${
          busy ? "pointer-events-none opacity-50" : ""
        }`}
      >
        <ArrowLeft size={18} />

        Back to Products
      </Link>

      <section className="flex items-center justify-between gap-5 rounded-3xl bg-[#164E41] p-7 text-white sm:p-9">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#D9E5D5]">
            Marketplace Catalogue
          </p>

          <h1 className="mt-3 text-3xl font-semibold">
            Create Product
          </h1>

          <p className="mt-2 text-sm text-[#D9E5D5]">
            Add a new product to your catalogue.
          </p>
        </div>

        <PackagePlus
          size={48}
          className="hidden shrink-0 sm:block"
          strokeWidth={1.5}
        />
      </section>

      {isLoading ? (
        <div
          role="status"
          className="flex items-center justify-center gap-3 rounded-2xl border border-[#E7E5DC] bg-white p-14 text-sm text-[#164E41]"
        >
          <LoaderCircle className="animate-spin" />

          Checking selling eligibility...
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-red-200 bg-white p-6">
          <AlertCircle
            size={28}
            className="text-red-500"
          />

          <p className="mt-3 text-sm text-red-700">
            {loadError}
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
      ) : creationResult ? (
        <section className="rounded-2xl border border-[#E7E5DC] bg-white p-8 text-center">
          <CheckCircle2
            size={48}
            className="mx-auto text-[#164E41]"
          />

          <h2 className="mt-5 text-xl font-semibold text-[#292D29]">
            Product Draft Created
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            Your product has been saved successfully.
          </p>

          {creationResult.totalImages > 0 && (
            <p className="mt-2 text-sm text-gray-600">
              {creationResult.uploadedImages} of{" "}
              {creationResult.totalImages} images
              confirmed uploaded.
            </p>
          )}

          {creationResult.warning && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
            >
              {creationResult.warning}
            </div>
          )}

          <Link
            href={productDetailsHref}
            className="mt-6 inline-flex rounded-xl bg-[#164E41] px-5 py-3 text-sm font-medium text-white"
          >
            View Product Details
          </Link>
        </section>
      ) : !canCreate ? (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <ShieldAlert
            size={28}
            className="text-amber-700"
          />

          <h2 className="mt-4 font-semibold text-amber-900">
            Product Creation Restricted
          </h2>

          <p className="mt-2 text-sm text-amber-800">
            Your business must satisfy all selling
            eligibility requirements before creating
            products.
          </p>

          <Link
            href="/business-profile"
            className="mt-4 inline-block text-sm font-semibold text-[#164E41]"
          >
            View Business Profile
          </Link>
        </section>
      ) : (
        <>
          {progressMessage && (
            <div
              role="status"
              className="flex items-center gap-3 rounded-xl border border-[#D9E5D5] bg-white p-4 text-sm text-[#164E41]"
            >
              <LoaderCircle
                size={19}
                className="animate-spin"
              />

              {progressMessage}
            </div>
          )}

          {uncertainCreation && (
            <div
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
            >
              The product creation result could not
              be confirmed. Check your catalogue
              before attempting to create it again.

              <Link
                href="/products"
                className="mt-3 block font-semibold"
              >
                Check Product Catalogue
              </Link>
            </div>
          )}

          <ProductForm
            mode="create"
            busy={busy}
            disabled={uncertainCreation}
            submitLabel={
              busy ? progressMessage : undefined
            }
            onSubmit={handleCreate}
            onCancel={() =>
              router.push("/products")
            }
          />
        </>
      )}
    </div>
  );
}

export default function CreateProductPage() {
  const user = useAuthStore(
    (state) => state.user
  );

  return (
    <CreateProductContent
      key={user?.id ?? "vendor"}
    />
  );
}