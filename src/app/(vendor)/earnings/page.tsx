"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  Wallet,
  RefreshCw,
  AlertCircle,
  Info,
  LoaderCircle,
} from "lucide-react";

import {
  getVendorEarnings,
  getVendorEarningErrorMessage,
  isEarningRequestCancelled,
} from "@/services/earningService";

import type {
  VendorEarningsResponse,
  VendorEarningStatusFilter,
} from "@/types/earning";

import {
  formatEarningAmount,
} from "@/utils/earning";

import EarningsSummaryCards
  from "@/components/earnings/EarningsSummaryCards";

import EarningsFilters
  from "@/components/earnings/EarningsFilters";

import EarningsHistoryTable
  from "@/components/earnings/EarningsHistoryTable";

import EarningsPagination
  from "@/components/earnings/EarningsPagination";

import EarningsSkeleton
  from "@/components/earnings/EarningsSkeleton";

interface EarningsRequestResult {
  key: string;

  data: VendorEarningsResponse | null;

  error: string;
}

export default function VendorEarningsPage() {
  // Earnings filters.

  const [status, setStatus] =
    useState<VendorEarningStatusFilter>("all");

  const [page, setPage] = useState(1);

  const [limit, setLimit] = useState(10);

  const [refreshKey, setRefreshKey] =
    useState(0);

  // API request result.

  const [result, setResult] =
    useState<EarningsRequestResult | null>(
      null
    );

  const requestKey =
    `${status}:${page}:${limit}:${refreshKey}`;

  const loading =
    result?.key !== requestKey;

  const data =
    result?.key === requestKey
      ? result.data
      : null;

  const error =
    result?.key === requestKey
      ? result.error
      : "";

  // Retrieve earnings from the backend.

  useEffect(() => {
    const controller =
      new AbortController();

    getVendorEarnings(
      {
        status,
        page,
        limit,
      },

      controller.signal
    )
      .then((response) => {
        if (controller.signal.aborted) {
          return;
        }

        // Correct an outdated page number.

        const maximumPage = Math.min(
          response.pagination.totalPages,
          1000
        );

        if (page > maximumPage) {
          setPage(
            Math.max(1, maximumPage)
          );

          return;
        }

        setResult({
          key: requestKey,

          data: response,

          error: "",
        });
      })
      .catch((requestError: unknown) => {
        if (
          controller.signal.aborted ||
          isEarningRequestCancelled(
            requestError
          )
        ) {
          return;
        }

        setResult({
          key: requestKey,

          data: null,

          error:
            getVendorEarningErrorMessage(
              requestError
            ),
        });
      });

    return () => {
      controller.abort();
    };
  }, [
    status,
    page,
    limit,
    requestKey,
  ]);

  // Refresh the current earnings view.

  const handleRefresh = () => {
    setRefreshKey(
      (previous) => previous + 1
    );
  };

  // Reset pagination when filters change.

  const handleStatusChange = (
    nextStatus: VendorEarningStatusFilter
  ) => {
    setStatus(nextStatus);

    setPage(1);
  };

  const handleLimitChange = (
    nextLimit: number
  ) => {
    setLimit(nextLimit);

    setPage(1);
  };

  const handlePageChange = (
    nextPage: number
  ) => {
    if (
      Number.isInteger(nextPage) &&
      nextPage >= 1 &&
      nextPage <= 1000
    ) {
      setPage(nextPage);
    }
  };

  return (
    <div className="min-w-0 space-y-6">

      {/* Page header */}

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D9E5D5] text-[#164E41]">
            <Wallet size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#292D29] sm:text-3xl">
              Earnings
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Track your sales, commissions
              and vendor earnings.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleRefresh}
          className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-[#E7E5DC] bg-white px-4 py-2.5 text-sm font-medium text-[#164E41] transition hover:bg-[#F7F4EC] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              loading
                ? "animate-spin"
                : ""
            }
          />

          Refresh
        </button>
      </div>

      {/* Initial loading state */}

      {!result && loading && (
        <EarningsSkeleton />
      )}

      {/* Error state */}

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-white p-8 text-center"
        >
          <AlertCircle
            size={30}
            className="mx-auto mb-4 text-red-600"
          />

          <h2 className="text-lg font-semibold text-[#292D29]">
            Unable to Load Earnings
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {error}
          </p>

          <button
            type="button"
            onClick={handleRefresh}
            className="mt-5 rounded-xl bg-[#164E41] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#103B32]"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Dashboard content */}

      {result && (data || loading) && (
        <div
          className="space-y-6"
          aria-busy={loading}
        >
          {/* Financial summary */}

          {(data ?? result.data) && (
            <EarningsSummaryCards
              summary={
                (data ?? result.data)!.summary
              }
            />
          )}

          {/* Settlement information */}

          <div className="flex items-start gap-3 rounded-xl border border-[#D9E5D5] bg-[#EEF4EB] p-4">
            <Info
              size={19}
              className="mt-0.5 shrink-0 text-[#164E41]"
            />

            <div>
              <h3 className="text-sm font-semibold text-[#164E41]">
                Understanding Your Earnings
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                Earnings become eligible after
                successful delivery and administrative
                payment confirmation. Eligible
                earnings do not indicate that a
                payout has already been made.
              </p>
            </div>
          </div>

          {/* Additional financial information */}

          {data && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E7E5DC] bg-white p-5">
                <p className="text-xs font-medium text-gray-500">
                  Total Net Earnings
                </p>

                <p className="mt-2 text-xl font-semibold text-[#164E41]">
                  {formatEarningAmount(
                    data.summary
                      .totalVendorEarningsPaise
                  )}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Pending and eligible earnings
                </p>
              </div>

              <div className="rounded-xl border border-[#E7E5DC] bg-white p-5">
                <p className="text-xs font-medium text-gray-500">
                  Voided Earnings
                </p>

                <p className="mt-2 text-xl font-semibold text-red-700">
                  {formatEarningAmount(
                    data.summary.voidedEarningsPaise
                  )}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Excluded from active earnings
                </p>
              </div>
            </div>
          )}

          {/* Earnings history heading */}

          <div>
            <h2 className="text-lg font-semibold text-[#292D29]">
              Earnings History
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Review financial records for
              your individual fulfillments.
            </p>
          </div>

          {/* Filters */}

          <EarningsFilters
            status={status}
            limit={limit}
            busy={loading}
            onStatusChange={handleStatusChange}
            onLimitChange={handleLimitChange}
          />

          {/* Loading updated results */}

          {loading && (
            <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border border-[#E7E5DC] bg-white p-8">
              <LoaderCircle
                size={24}
                className="animate-spin text-[#164E41]"
              />

              <p
                role="status"
                className="text-sm text-gray-500"
              >
                Updating earnings...
              </p>
            </div>
          )}

          {/* Earnings records and pagination */}

          {!loading && data && (
            <>
              <EarningsHistoryTable
                earnings={data.earnings}
              />

              <EarningsPagination
                pagination={data.pagination}
                busy={loading}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}