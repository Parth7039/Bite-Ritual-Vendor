"use client";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  Package,
  Search,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Truck,
} from "lucide-react";

import Link from "next/link";

import {
  getVendorOrders,
  getVendorOrderErrorMessage,
  isOrderRequestCancelled,
} from "@/services/orderService";

import {
  fulfillmentStatuses,
  fulfillmentStatusLabels,
} from "@/types/order";

import type {
  FulfillmentStatus,
  VendorOrdersResponse,
} from "@/types/order";

import OrderStatusBadge from
  "@/components/orders/OrderStatusBadge";

const PAGE_SIZE = 10;

type StatusFilter =
  FulfillmentStatus | "all";

const formatCurrency = (
  amount: number
): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",

    currency: "INR",

    minimumFractionDigits: 0,

    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (
  value: string
): string => {
  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",

    month: "short",

    year: "numeric",
  });
};

export default function VendorOrdersPage() {
  const [data, setData] =
    useState<VendorOrdersResponse | null>(
      null
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState("");

  const [page, setPage] = useState(1);

  const [status, setStatus] =
    useState<StatusFilter>("all");

  const [searchInput, setSearchInput] =
    useState("");

  const [search, setSearch] = useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  // Load vendor orders.
  useEffect(() => {
    const controller =
      new AbortController();

    const loadOrders = async () => {
      try {
        setLoading(true);

        setError("");

        setData(null);

        const response =
          await getVendorOrders(
            {
              page,

              limit: PAGE_SIZE,

              status:
                status === "all"
                  ? undefined
                  : status,

              search:
                search || undefined,
            },
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        // Handle orders disappearing from
        // the current filtered page.
        if (
          page >
          response.pagination.totalPages
        ) {
          setPage(
            response.pagination.totalPages
          );

          return;
        }

        setData(response);

      } catch (err) {
        if (
          controller.signal.aborted ||
          isOrderRequestCancelled(err)
        ) {
          return;
        }

        setError(
          getVendorOrderErrorMessage(err)
        );

        setData(null);

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadOrders();

    return () => {
      controller.abort();
    };
  }, [
    page,
    status,
    search,
    refreshKey,
  ]);

  const handleSearch = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setPage(1);

    setSearch(
      searchInput.trim()
    );
  };

  const handleStatusChange = (
    value: StatusFilter
  ) => {
    setPage(1);

    setStatus(value);
  };

  const handleReset = () => {
    setPage(1);

    setStatus("all");

    setSearch("");

    setSearchInput("");
  };

  const handleRefresh = () => {
    setRefreshKey(
      (previous) => previous + 1
    );
  };

  const orders =
    data?.orders ?? [];

  const pagination =
    data?.pagination;

  const hasFilters =
    status !== "all" ||
    search.length > 0;

  return (
    <div className="space-y-6">

      {/* Page heading */}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#292D29] sm:text-3xl">
            Orders
          </h1>

          <p className="mt-2 text-sm text-[#777D75]">
            View orders assigned to your business and
            track their fulfillment progress.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E7E5DC] bg-white px-4 py-2.5 text-sm font-medium text-[#164E41] transition hover:bg-[#F7F4EC] disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={
              loading ? "animate-spin" : ""
            }
          />

          Refresh
        </button>
      </div>

      {/* Orders section */}

      <section className="overflow-hidden rounded-2xl border border-[#E7E5DC] bg-white shadow-sm">

        {/* Filters */}

        <div className="border-b border-[#E7E5DC] p-4 sm:p-6">
          <div className="flex flex-col gap-4 xl:flex-row">

            <form
              onSubmit={handleSearch}
              className="flex min-w-0 flex-1 gap-2"
            >
              <div className="relative min-w-0 flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="search"
                  aria-label="Search order number"
                  value={searchInput}
                  maxLength={100}
                  onChange={(event) =>
                    setSearchInput(
                      event.target.value
                    )
                  }
                  placeholder="Search order number..."
                  className="w-full rounded-xl border border-[#E7E5DC] bg-[#FAFAF8] py-3 pl-11 pr-4 text-sm text-[#292D29] outline-none transition focus:border-[#164E41] focus:ring-2 focus:ring-[#164E41]/10"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-[#164E41] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#103B32]"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap gap-3">
              <select
                aria-label="Filter orders by status"
                value={status}
                onChange={(event) =>
                  handleStatusChange(
                    event.target.value as StatusFilter
                  )
                }
                className="min-w-40 flex-1 rounded-xl border border-[#E7E5DC] bg-white px-4 py-3 text-sm text-[#292D29] outline-none focus:border-[#164E41]"
              >
                <option value="all">
                  All Statuses
                </option>

                {fulfillmentStatuses.map(
                  (value) => (
                    <option
                      key={value}
                      value={value}
                    >
                      {
                        fulfillmentStatusLabels[
                          value
                        ]
                      }
                    </option>
                  )
                )}
              </select>

              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl border border-[#E7E5DC] px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-[#F7F4EC]"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Loading state */}

        {loading && (
          <div
            role="status"
            className="flex min-h-72 flex-col items-center justify-center p-8"
          >
            <LoaderCircle
              size={30}
              className="animate-spin text-[#164E41]"
            />

            <p className="mt-4 text-sm text-gray-500">
              Loading your orders...
            </p>
          </div>
        )}

        {/* Error state */}

        {!loading && error && (
          <div
            role="alert"
            className="flex min-h-72 flex-col items-center justify-center p-8 text-center"
          >
            <AlertCircle
              size={32}
              className="text-red-500"
            />

            <h2 className="mt-4 font-semibold text-[#292D29]">
              Unable to load orders
            </h2>

            <p className="mt-2 max-w-md text-sm text-gray-500">
              {error}
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-5 rounded-xl bg-[#164E41] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#103B32]"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty state */}

        {!loading &&
          !error &&
          orders.length === 0 && (
            <div className="flex min-h-80 flex-col items-center justify-center p-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F7F4EC] text-[#164E41]">
                <ShoppingBag size={28} />
              </div>

              <h2 className="mt-5 text-lg font-semibold text-[#292D29]">
                {hasFilters
                  ? "No matching orders"
                  : "No orders yet"}
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
                {hasFilters
                  ? "Try a different search term or update your status filter."
                  : "Orders containing your products will appear here once customers place purchases."}
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-5 text-sm font-semibold text-[#164E41] hover:underline"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}

        {/* Orders table */}

        {!loading &&
          !error &&
          orders.length > 0 && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="border-b border-[#E7E5DC] bg-[#FAFAF8]">
                    <tr className="text-xs font-semibold text-gray-500">
                      <th className="px-6 py-4">
                        Fulfillment
                      </th>

                      <th className="px-5 py-4">
                        Date
                      </th>

                      <th className="px-5 py-4">
                        Products
                      </th>

                      <th className="px-5 py-4">
                        Subtotal
                      </th>

                      <th className="px-5 py-4">
                        Status
                      </th>

                      <th className="px-5 py-4">
                        Shipment
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#E7E5DC]">
                    {orders.map((order) => (
                      <tr
                        key={order.id}
                        className="transition hover:bg-[#FAFAF8]"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F4EC] text-[#164E41]">
                              <Package size={18} />
                            </div>

                            <Link
                            href={`/orders/${encodeURIComponent(order.id)}`}
                            className="whitespace-nowrap text-sm font-semibold text-[#164E41] hover:underline"
                            >
                            {order.fulfillmentNumber}
                            </Link>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-sm text-gray-500">
                          {formatDate(
                            order.createdAt
                          )}
                        </td>

                        <td className="px-5 py-5 text-sm text-[#292D29]">
                          {order.productCount}

                          <span className="ml-1 text-xs text-gray-500">
                            {
                              order.productCount === 1
                                ? "product"
                                : "products"
                            }
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-sm font-semibold text-[#164E41]">
                          {formatCurrency(
                            order.subtotal
                          )}
                        </td>

                        <td className="px-5 py-5">
                          <OrderStatusBadge
                            status={order.status}
                          />
                        </td>

                        <td className="px-5 py-5">
                          {order.trackingNumber ||
                          order.courierName ? (
                            <div className="flex items-start gap-2">
                              <Truck
                                size={16}
                                className="mt-0.5 shrink-0 text-[#164E41]"
                              />

                              <div>
                                <p className="text-xs font-medium text-[#292D29]">
                                  {
                                    order.courierName ??
                                    "Shipment"
                                  }
                                </p>

                                {order.trackingNumber && (
                                  <p className="mt-1 max-w-32 break-all text-xs text-gray-500">
                                    {
                                      order.trackingNumber
                                    }
                                  </p>
                                )}
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">
                              Not assigned
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}

              {pagination && (
                <div className="flex flex-col gap-4 border-t border-[#E7E5DC] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-gray-500">
                    Showing{" "}

                    {(pagination.currentPage - 1) *
                      pagination.limit + 1}

                    {"–"}

                    {Math.min(
                      pagination.currentPage *
                        pagination.limit,

                      pagination.totalItems
                    )}

                    {" of "}

                    {pagination.totalItems}

                    {" orders"}
                  </p>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Previous page"
                      disabled={
                        !pagination.hasPreviousPage ||
                        loading
                      }
                      onClick={() =>
                        setPage((previous) =>
                          Math.max(1, previous - 1)
                        )
                      }
                      className="rounded-lg border border-[#E7E5DC] p-2 text-[#164E41] hover:bg-[#F7F4EC] disabled:opacity-30"
                    >
                      <ChevronLeft size={17} />
                    </button>

                    <span className="text-xs font-medium text-gray-600">
                      Page {pagination.currentPage} of{" "}
                      {pagination.totalPages}
                    </span>

                    <button
                      type="button"
                      aria-label="Next page"
                      disabled={
                        !pagination.hasNextPage ||
                        loading
                      }
                      onClick={() =>
                        setPage(
                          (previous) => previous + 1
                        )
                      }
                      className="rounded-lg border border-[#E7E5DC] p-2 text-[#164E41] hover:bg-[#F7F4EC] disabled:opacity-30"
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
      </section>
    </div>
  );
}