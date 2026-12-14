"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import {
  Package,
  Plus,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ShieldAlert,
  SearchX,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Eye,
} from "lucide-react";

import { useAuthStore } from "@/store/authStore";

import ProductStatistics from "@/components/products/ProductStatistics";
import ProductFilters from "@/components/products/ProductFilters";
import ProductThumbnail from "@/components/products/ProductThumbnail";
import ProductStatusBadge from "@/components/products/ProductStatusBadge";
import ProductStockBadge from "@/components/products/ProductStockBadge";

import {
  getVendorProducts,
  getVendorProductErrorMessage,
  isProductRequestCancelled,
} from "@/services/productService";

import type {
  VendorProduct,
  VendorProductFilters,
  VendorProductsResponse,
} from "@/types/product";

import {
  DEFAULT_PRODUCT_FILTERS,
  DEFAULT_LOW_STOCK_THRESHOLD,
  formatProductCategory,
  formatProductPrice,
  formatProductDate,
  formatProductQuantity,
  hasActiveProductFilters,
} from "@/utils/product";

// Search debounce duration.
const SEARCH_DEBOUNCE_MS = 400;

// Shared section styling.
const sectionClass =
  "rounded-2xl border border-[#E7E5DC] bg-white shadow-sm";

// Shared primary button styling.
const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-xl bg-[#164E41] px-5 py-3 text-sm " +
  "font-medium text-white transition hover:bg-[#123D33]";

// Product details URL.
const getProductDetailsUrl = (
  productId: string
): string => {
  return `/products/${encodeURIComponent(productId)}`;
};

// -----------------------------------------
// Loading skeleton.
// -----------------------------------------
function ProductTableSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading products"
      className="divide-y divide-[#E7E5DC]"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="flex animate-pulse items-center gap-4 p-5"
        >
          <div className="h-14 w-14 shrink-0 rounded-xl bg-[#F7F4EC]" />

          <div className="min-w-0 flex-1 space-y-3">
            <div className="h-4 w-40 max-w-full rounded bg-[#F7F4EC]" />

            <div className="h-3 w-24 rounded bg-[#F7F4EC]" />
          </div>

          <div className="hidden h-5 w-20 rounded bg-[#F7F4EC] md:block" />

          <div className="hidden h-6 w-24 rounded-full bg-[#F7F4EC] lg:block" />

          <div className="h-9 w-9 rounded-lg bg-[#F7F4EC]" />
        </div>
      ))}
    </div>
  );
}

// -----------------------------------------
// Product pricing.
// -----------------------------------------
function ProductPrice({
  product,
}: {
  product: VendorProduct;
}) {
  const hasComparisonPrice =
    typeof product.compareAtPrice === "number" &&
    product.compareAtPrice > product.price;

  return (
    <div className="space-y-1">
      <p className="whitespace-nowrap text-sm font-semibold text-[#292D29]">
        {formatProductPrice(product.price)}
      </p>

      {hasComparisonPrice && (
        <p className="text-xs text-gray-400 line-through">
          {formatProductPrice(
            product.compareAtPrice
          )}
        </p>
      )}
    </div>
  );
}

// -----------------------------------------
// Desktop product table.
// -----------------------------------------
function ProductTable({
  products,
  lowStockThreshold,
}: {
  products: VendorProduct[];
  lowStockThreshold: number;
}) {
  return (
    <div className="hidden overflow-x-auto lg:block">
      <table className="w-full min-w-[950px] text-left">
        <thead className="border-b border-[#E7E5DC] bg-[#F7F4EC]/60">
          <tr className="text-xs font-medium text-gray-500">
            <th className="px-5 py-4">
              Product
            </th>

            <th className="px-5 py-4">
              Category
            </th>

            <th className="px-5 py-4">
              Price
            </th>

            <th className="px-5 py-4">
              Inventory
            </th>

            <th className="px-5 py-4">
              Status
            </th>

            <th className="px-5 py-4">
              Last Updated
            </th>

            <th className="px-5 py-4 text-right">
              Action
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-[#E7E5DC]">
          {products.map((product) => (
            <tr
              key={product._id}
              className="transition hover:bg-[#F7F4EC]/40"
            >
              {/* Product name and thumbnail */}
              <td className="px-5 py-5">
                <Link
                  href={getProductDetailsUrl(
                    product._id
                  )}
                  className="group flex items-center gap-3"
                >
                  <ProductThumbnail
                    src={product.images?.[0]}
                    alt={product.name}
                    size="md"
                  />

                  <div className="min-w-0">
                    <p className="max-w-[220px] truncate text-sm font-semibold text-[#292D29] transition group-hover:text-[#164E41]">
                      {product.name}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      SKU: {product.sku || "—"}
                    </p>

                    {product.isFeatured && (
                      <p className="mt-1 text-[10px] font-medium text-[#164E41]">
                        Featured Product
                      </p>
                    )}
                  </div>
                </Link>
              </td>

              {/* Category */}
              <td className="px-5 py-5">
                <span className="whitespace-nowrap text-sm text-gray-600">
                  {formatProductCategory(
                    product.category
                  )}
                </span>
              </td>

              {/* Price */}
              <td className="px-5 py-5">
                <ProductPrice product={product} />
              </td>

              {/* Inventory */}
              <td className="px-5 py-5">
                <ProductStockBadge
                  stock={product.stock}
                  threshold={lowStockThreshold}
                />
              </td>

              {/* Approval and publication status */}
              <td className="px-5 py-5">
                <ProductStatusBadge
                  status={product.approvalStatus}
                  isActive={product.isActive}
                  isArchived={product.isArchived}
                  isAdminRestricted={
                    product.isAdminRestricted
                  }
                  showPublication
                />
              </td>

              {/* Last updated */}
              <td className="px-5 py-5">
                <p className="whitespace-nowrap text-xs text-gray-500">
                  {formatProductDate(
                    product.updatedAt
                  )}
                </p>
              </td>

              {/* Details link */}
              <td className="px-5 py-5">
                <div className="flex justify-end">
                  <Link
                    href={getProductDetailsUrl(
                      product._id
                    )}
                    aria-label={`View ${product.name}`}
                    title="View product details"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E5DC] text-[#164E41] transition hover:border-[#164E41] hover:bg-[#164E41]/5"
                  >
                    <Eye size={18} />
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// -----------------------------------------
// Mobile product cards.
// -----------------------------------------
function ProductMobileList({
  products,
  lowStockThreshold,
}: {
  products: VendorProduct[];
  lowStockThreshold: number;
}) {
  return (
    <div className="divide-y divide-[#E7E5DC] lg:hidden">
      {products.map((product) => (
        <article
          key={product._id}
          className="p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <ProductThumbnail
              src={product.images?.[0]}
              alt={product.name}
              size="lg"
            />

            <div className="min-w-0 flex-1">
              <Link
                href={getProductDetailsUrl(
                  product._id
                )}
                className="break-words text-sm font-semibold text-[#292D29] hover:text-[#164E41]"
              >
                {product.name}
              </Link>

              <p className="mt-1 text-xs text-gray-500">
                SKU: {product.sku || "—"}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {formatProductCategory(
                  product.category
                )}
              </p>

              <ProductStatusBadge
                status={product.approvalStatus}
                isActive={product.isActive}
                isArchived={product.isArchived}
                isAdminRestricted={
                  product.isAdminRestricted
                }
                showPublication
                className="mt-3"
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 rounded-xl bg-[#F7F4EC]/60 p-3">
            <div>
              <p className="mb-2 text-[11px] text-gray-500">
                Selling Price
              </p>

              <ProductPrice product={product} />
            </div>

            <div>
              <p className="mb-2 text-[11px] text-gray-500">
                Inventory
              </p>

              <ProductStockBadge
                stock={product.stock}
                threshold={lowStockThreshold}
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-[11px] text-gray-400">
              Updated{" "}
              {formatProductDate(
                product.updatedAt
              )}
            </p>

            <Link
              href={getProductDetailsUrl(
                product._id
              )}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#164E41]"
            >
              View Details

              <ArrowUpRight size={15} />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}

// -----------------------------------------
// Pagination helpers.
// -----------------------------------------
const getVisiblePages = (
  currentPage: number,
  totalPages: number
): number[] => {
  const maximumVisible = 5;

  const start = Math.max(
    1,
    Math.min(
      currentPage - 2,
      totalPages - maximumVisible + 1
    )
  );

  const end = Math.min(
    totalPages,
    start + maximumVisible - 1
  );

  return Array.from(
    { length: Math.max(0, end - start + 1) },
    (_, index) => start + index
  );
};

// -----------------------------------------
// Pagination component.
// -----------------------------------------
function ProductPagination({
  response,
  onPageChange,
  isLoading,
}: {
  response: VendorProductsResponse;
  onPageChange: (page: number) => void;
  isLoading: boolean;
}) {
  const {
    currentPage,
    totalPages,
    totalItems,
    limit,
    hasNextPage,
    hasPreviousPage,
  } = response.pagination;

  if (totalItems === 0) {
    return null;
  }

  const firstItem =
    (currentPage - 1) * limit + 1;

  const lastItem = Math.min(
    currentPage * limit,
    totalItems
  );

  const visiblePages = getVisiblePages(
    currentPage,
    totalPages
  );

  const buttonClass =
    "inline-flex h-9 min-w-9 items-center " +
    "justify-center rounded-lg border " +
    "border-[#E7E5DC] px-2 text-xs font-medium " +
    "transition disabled:cursor-not-allowed " +
    "disabled:opacity-40";

  return (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-[#E7E5DC] px-5 py-5 sm:flex-row">
      <p className="text-xs text-gray-500">
        Showing{" "}
        <span className="font-medium text-[#292D29]">
          {formatProductQuantity(firstItem)}–
          {formatProductQuantity(lastItem)}
        </span>{" "}
        of{" "}
        <span className="font-medium text-[#292D29]">
          {formatProductQuantity(totalItems)}
        </span>{" "}
        products
      </p>

      <nav
        aria-label="Product catalogue pagination"
        className="flex flex-wrap items-center justify-center gap-1.5"
      >
        <button
          type="button"
          aria-label="Previous page"
          disabled={
            isLoading || !hasPreviousPage
          }
          onClick={() =>
            onPageChange(currentPage - 1)
          }
          className={`${buttonClass} text-gray-600 hover:bg-[#F7F4EC]`}
        >
          <ChevronLeft size={16} />
        </button>

        {visiblePages.map((page) => (
          <button
            key={page}
            type="button"
            aria-label={`Page ${page}`}
            aria-current={
              currentPage === page
                ? "page"
                : undefined
            }
            disabled={isLoading}
            onClick={() => onPageChange(page)}
            className={`${buttonClass} ${
              page === currentPage
                ? "border-[#164E41] bg-[#164E41] text-white"
                : "text-gray-600 hover:bg-[#F7F4EC]"
            }`}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          aria-label="Next page"
          disabled={
            isLoading || !hasNextPage
          }
          onClick={() =>
            onPageChange(currentPage + 1)
          }
          className={`${buttonClass} text-gray-600 hover:bg-[#F7F4EC]`}
        >
          <ChevronRight size={16} />
        </button>
      </nav>
    </div>
  );
}

// -----------------------------------------
// Main catalogue content.
// -----------------------------------------
function VendorProductsContent() {
  const [filters, setFilters] = useState<
    Required<VendorProductFilters>
  >({
    ...DEFAULT_PRODUCT_FILTERS,
  });

  const [
    debouncedSearch,
    setDebouncedSearch,
  ] = useState("");

  const [response, setResponse] =
    useState<VendorProductsResponse | null>(
      null
    );

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [lastFetchedAt, setLastFetchedAt] =
    useState<string | null>(null);

  // Delay API searches until the vendor
  // finishes typing.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(
        filters.search.trim()
      );
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [filters.search]);

  const {
    page,
    limit,
    category,
    status,
    stock,
    publication,
    archived,
    sort,
  } = filters;

  const isSearchPending =
    filters.search.trim() !== debouncedSearch;

  // Retrieve products whenever the
  // effective query changes.
  useEffect(() => {
    if (isSearchPending) {
      return;
    }

    const controller = new AbortController();

    const loadProducts = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const result =
          await getVendorProducts(
            {
              page,
              limit,
              search: debouncedSearch,
              category,
              status,
              stock,
              publication,
              archived,
              sort,
            },
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        // Correct out-of-range pagination
        // after products are archived or removed
        // from the matching result set.
        const lastPage = Math.max(
          1,
          result.pagination.totalPages
        );

        if (page > lastPage) {
          setFilters((current) => ({
            ...current,
            page: lastPage,
          }));

          return;
        }

        setResponse(result);

        setLastFetchedAt(
          new Date().toISOString()
        );

      } catch (error) {
        if (
          controller.signal.aborted ||
          isProductRequestCancelled(error)
        ) {
          return;
        }

        setResponse(null);

        setError(
          getVendorProductErrorMessage(
            error,
            "Unable to retrieve your product catalogue."
          )
        );

      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void loadProducts();

    return () => {
      controller.abort();
    };
  }, [
    page,
    limit,
    category,
    status,
    stock,
    publication,
    archived,
    sort,
    debouncedSearch,
    isSearchPending,
    refreshKey,
  ]);

  const isBusy =
    isLoading || isSearchPending;

  const products =
    response?.products ?? [];

  const canCreateProduct =
    response?.permissions.canCreateProduct ===
    true;

  const canSell =
    response?.permissions.canSell === true;

  const lowStockThreshold =
    response?.configuration.lowStockThreshold ??
    DEFAULT_LOW_STOCK_THRESHOLD;

  const hasFilters =
    hasActiveProductFilters(filters);

  const refreshProducts = () => {
    setRefreshKey(
      (current) => current + 1
    );
  };

  const resetFilters = () => {
    setFilters({
      ...DEFAULT_PRODUCT_FILTERS,
      limit: filters.limit,
    });
  };

  const changePage = (
    nextPage: number
  ) => {
    if (
      nextPage < 1 ||
      nextPage === filters.page ||
      isBusy
    ) {
      return;
    }

    setFilters((current) => ({
      ...current,
      page: nextPage,
    }));
  };

  return (
    <div className="space-y-7">
      {/* Page header */}
      <section className="relative overflow-hidden rounded-3xl bg-[#164E41] px-6 py-8 text-white sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full border border-white/10" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-[#D9E5D5]">
              Marketplace Catalogue
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Products
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#D9E5D5]">
              Create and manage your product
              listings, inventory and marketplace
              catalogue from one centralized
              workspace.
            </p>
          </div>

          <div className="hidden shrink-0 rounded-3xl border border-white/15 bg-white/5 p-6 lg:flex">
            <Package
              size={62}
              strokeWidth={1.3}
              className="text-[#D9E5D5]"
            />
          </div>
        </div>
      </section>

      {/* Catalogue actions */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#292D29]">
            Product Overview
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Monitor your catalogue and product
            performance.
          </p>

          {lastFetchedAt && !error && (
            <p className="mt-2 text-[11px] text-gray-400">
              Last refreshed:{" "}
              {formatProductDate(
                lastFetchedAt,
                true
              )}{" "}
              IST
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isBusy}
            onClick={refreshProducts}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7E5DC] bg-white px-4 py-3 text-sm font-medium text-[#292D29] transition hover:border-[#164E41] hover:text-[#164E41] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={
                isBusy ? "animate-spin" : ""
              }
            />

            Refresh
          </button>

          {canCreateProduct && !isBusy ? (
          <Link
            href="/products/create"
            className={primaryButtonClass}
          >
            <Plus size={19} />

            Add Product
          </Link>
        ) : (
          <button
            type="button"
            disabled
            title={
              isBusy
                ? "Loading product permissions"
                : "Selling eligibility is required"
            }
            className={`${primaryButtonClass} cursor-not-allowed opacity-50`}
          >
            <Plus size={19} />

            Add Product
          </button>
        )}
        </div>
      </section>

      {/* Selling restriction notice */}
      {response && !canSell && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
              <ShieldAlert size={22} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-amber-900">
                Selling Access Restricted
              </h3>

              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-amber-800">
                You can view your existing
                product catalogue, but creating,
                editing and managing products
                requires an approved business
                profile and valid selling
                eligibility.
              </p>

              <Link
                href="/business-profile"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900"
              >
                View Business Profile

                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Live statistics */}
      <ProductStatistics
        statistics={response?.statistics}
        isLoading={
          isBusy && !response
        }
        lowStockThreshold={
          lowStockThreshold
        }
      />

      {/* Search and filters */}
      <ProductFilters
        filters={filters}
        onChange={setFilters}
        totalItems={
          isBusy
            ? undefined
            : response?.pagination.totalItems
        }
      />

      {/* Catalogue results */}
      <section
        aria-busy={isBusy}
        className={sectionClass}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#E7E5DC] p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-semibold text-[#292D29]">
              Product Catalogue
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              View and manage your marketplace
              product listings.
            </p>
          </div>

          {isBusy && (
            <div
              role="status"
              className="flex items-center gap-2 text-xs text-[#164E41]"
            >
              <LoaderCircle
                size={17}
                className="animate-spin"
              />

              <span className="hidden sm:inline">
                Loading products...
              </span>
            </div>
          )}
        </div>

        {/* Loading state */}
        {isBusy ? (
          <ProductTableSkeleton />
        ) : error ? (
          /* Error state */
          <div
            role="alert"
            className="flex flex-col items-center px-6 py-16 text-center"
          >
            <div className="rounded-2xl bg-red-50 p-4 text-red-600">
              <AlertCircle size={32} />
            </div>

            <h3 className="mt-5 text-base font-semibold text-[#292D29]">
              Unable to Load Products
            </h3>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-500">
              {error}
            </p>

            <button
              type="button"
              onClick={refreshProducts}
              className={`${primaryButtonClass} mt-6`}
            >
              <RefreshCw size={17} />

              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <div className="rounded-2xl bg-[#D9E5D5]/60 p-5 text-[#164E41]">
              {hasFilters ? (
                <SearchX
                  size={36}
                  strokeWidth={1.5}
                />
              ) : (
                <Package
                  size={36}
                  strokeWidth={1.5}
                />
              )}
            </div>

            <h3 className="mt-5 text-lg font-semibold text-[#292D29]">
              {hasFilters
                ? "No Matching Products"
                : "Your Catalogue is Empty"}
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
              {hasFilters
                ? "No products match your current search or filters. Try changing the selected filters."
                : canCreateProduct
                  ? "Your products will appear here after you create your first product listing."
                  : "Complete your selling eligibility requirements before creating product listings."}
            </p>

            {hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className={`${primaryButtonClass} mt-6`}
              >
                Clear Filters
              </button>
            ) : !canCreateProduct ? (
              <Link
                href="/business-profile"
                className={`${primaryButtonClass} mt-6`}
              >
                View Business Profile

                <ArrowUpRight size={16} />
              </Link>
            ) : (
              <Link
                href="/products/create"
                className={`${primaryButtonClass} mt-6`}
              >
                <Plus size={18} />

                Create Your First Product
              </Link>
            )}
          </div>
        ) : (
          /* Product results */
          <>
            <ProductTable
              products={products}
              lowStockThreshold={
                lowStockThreshold
              }
            />

            <ProductMobileList
              products={products}
              lowStockThreshold={
                lowStockThreshold
              }
            />

            {response && (
              <ProductPagination
                response={response}
                onPageChange={changePage}
                isLoading={isBusy}
              />
            )}
          </>
        )}
      </section>

      {/* Catalogue information */}
      <div className="rounded-xl border border-[#E7E5DC] bg-[#F7F4EC]/60 p-4">
        <p className="text-xs leading-relaxed text-gray-500">
          Product approval and publication are
          managed separately. Vendor products
          will become available to customers
          after administrative approval,
          publication and marketplace checkout
          integration are completed.
        </p>
      </div>
    </div>
  );
}

// -----------------------------------------
// Main page.
// -----------------------------------------
export default function VendorProductsPage() {
  const user = useAuthStore(
    (state) => state.user
  );

  // Reset catalogue state when the
  // authenticated account changes.
  return (
    <VendorProductsContent
      key={user?.id ?? "vendor"}
    />
  );
}