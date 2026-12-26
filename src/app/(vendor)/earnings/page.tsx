"use client";

import Link from "next/link";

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
  VendorEarning,
  VendorEarningStatus,
  VendorEarningSettlementStatus,
  VendorEarningsSummary,
} from "@/types/earning";

import {
  formatEarningAmount,
} from "@/utils/earning";

import EarningsFilters
  from "@/components/earnings/EarningsFilters";

import EarningsPagination
  from "@/components/earnings/EarningsPagination";

import EarningsSkeleton
  from "@/components/earnings/EarningsSkeleton";

// Lifecycle status and settlement status represent separate facts.
const lifecycleLabels: Record<VendorEarningStatus, string> = {
  pending_collection: "Awaiting collection",
  eligible: "Collection confirmed",
  voided: "Voided",
};

const settlementLabels: Record<VendorEarningSettlementStatus, { label: string; color: string }> = {
  not_eligible: { label: "Not eligible", color: "bg-gray-100 text-gray-700" },
  available: { label: "Available", color: "bg-[#D9E5D5] text-[#164E41]" },
  reserved: { label: "Reserved", color: "bg-amber-100 text-amber-800" },
  paid: { label: "Paid", color: "bg-green-100 text-green-800" },
  no_payment_due: { label: "No payment due", color: "bg-gray-100 text-gray-700" },
  requires_review: { label: "Requires review", color: "bg-red-100 text-red-800" },
};

function SettlementAwareSummary({ summary }: { summary: VendorEarningsSummary }) {
  const cards = [
    { label: "Total sales", amount: summary.totalSalesPaise, caption: "Active merchandise sales" },
    { label: "Platform commission", amount: summary.totalCommissionPaise, caption: "Commission on active earnings" },
    { label: "Pending collection", amount: summary.pendingCollectionPaise, caption: "Awaiting payment confirmation" },
    { label: "Available for settlement", amount: summary.availableEarningsPaise, caption: "Eligible and unreserved", featured: true },
    { label: "Reserved for payout", amount: summary.reservedEarningsPaise, caption: "Prepared or transfer in progress" },
    { label: "Paid earnings", amount: summary.paidEarningsPaise, caption: "Recorded verified payouts" },
  ];

  return (
    <section aria-label="Earnings balances" className="space-y-3">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className={`rounded-2xl border p-5 ${card.featured
            ? "border-[#164E41] bg-[#164E41] text-white"
            : "border-[#E7E5DC] bg-white text-[#292D29]"}`}>
            <p className="text-sm font-medium">{card.label}</p>
            <p className="mt-3 break-words text-2xl font-semibold tabular-nums">
              {formatEarningAmount(card.amount)}
            </p>
            <p className={`mt-2 text-xs ${card.featured ? "text-[#D9E5D5]" : "text-gray-500"}`}>{card.caption}</p>
          </div>
        ))}
      </div>
      {summary.bySettlementStatus.requires_review.count > 0 && (
        <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {summary.bySettlementStatus.requires_review.count} earnings record(s) need administrative review
          {" "}({formatEarningAmount(summary.reconciliationRequiredPaise)}).
          These records are excluded from available earnings.
        </div>
      )}
    </section>
  );
}

function SettlementAwareHistory({ earnings }: { earnings: VendorEarning[] }) {
  const head = "whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-gray-500";
  const cell = "px-4 py-4 align-top text-sm text-[#292D29]";
  if (earnings.length === 0) {
    return <div className="rounded-2xl border border-[#E7E5DC] bg-white p-10 text-center">
      <Wallet size={28} className="mx-auto text-[#164E41]" />
      <p className="mt-3 font-semibold text-[#292D29]">No earnings found</p>
      <p className="mt-1 text-sm text-gray-500">Earnings matching your filters will appear here.</p>
    </div>;
  }
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#E7E5DC] bg-white">
      <table className="w-full min-w-[900px]">
        <thead className="bg-[#F7F4EC]">
          <tr>
            {["Fulfillment", "Gross", "Commission", "Vendor share", "Collection status", "Settlement status", "Details"].map((label) => (
              <th className={head} key={label} scope="col">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E7E5DC]">
          {earnings.map((earning) => {
            const config = settlementLabels[earning.settlementStatus];
            const created = new Date(earning.createdAt);
            return (
              <tr key={earning.id}>
                <td className={cell}>
                  <p className="font-semibold">{earning.fulfillmentNumber ?? earning.fulfillmentId}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {Number.isFinite(created.getTime()) ? created.toLocaleDateString("en-IN", {
                      day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata",
                    }) : "—"}
                  </p>
                </td>
                <td className={`${cell} whitespace-nowrap`}>{formatEarningAmount(earning.grossAmountPaise)}</td>
                <td className={`${cell} whitespace-nowrap`}>{formatEarningAmount(earning.commissionAmountPaise)}</td>
                <td className={`${cell} whitespace-nowrap font-semibold`}>{formatEarningAmount(earning.vendorAmountPaise)}</td>
                <td className={cell}>{lifecycleLabels[earning.status]}</td>
                <td className={cell}>
                  <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${config?.color ?? "bg-red-100 text-red-800"}`}>
                    {config?.label ?? "Requires review"}
                  </span>
                </td>
                <td className={cell}>
                  <Link href={`/earnings/${earning.id}`} className="whitespace-nowrap font-medium text-[#164E41] hover:underline">View details</Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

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

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/payouts" className="inline-flex w-fit items-center justify-center rounded-xl bg-[#164E41] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#103B32]">
            View payouts
          </Link>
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

          {data && <SettlementAwareSummary summary={data.summary} />}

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
                Collection confirmation makes earnings eligible.
                The settlement status separately shows whether they are
                available, reserved, paid, or require review. Only the
                available balance represents unreserved eligible earnings.
                A prepared settlement does not mean funds have been transferred.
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
                  Lifetime active earnings, including amounts already paid.
                  Not an outstanding payout balance.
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
              Review financial records and settlement status for each fulfillment.
              The filter below applies to collection status, not payout status.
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
              <SettlementAwareHistory earnings={data.earnings} />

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