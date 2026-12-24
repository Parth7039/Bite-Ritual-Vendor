"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import { useParams } from "next/navigation";

import {
  ArrowLeft,
  Wallet,
  Package,
  Percent,
  AlertCircle,
  Info,
  RefreshCw,
  LoaderCircle,
} from "lucide-react";

import {
  getVendorEarningById,
  getVendorEarningErrorMessage,
  isEarningRequestCancelled,
} from "@/services/earningService";

import type {
  VendorEarningDetails,
} from "@/types/earning";

import {
  formatEarningAmount,
  formatEarningDate,
  formatCommissionRate,
} from "@/utils/earning";

import EarningStatusBadge
  from "@/components/earnings/EarningStatusBadge";

interface EarningDetailsResult {
  key: string;

  earning: VendorEarningDetails | null;

  error: string;
}

const formatStatus = (
  status: string
): string => {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
};

export default function VendorEarningDetailsPage() {
  const { earningId } =
    useParams<{ earningId: string }>();

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [result, setResult] =
    useState<EarningDetailsResult | null>(
      null
    );

  const requestKey =
    `${earningId}:${refreshKey}`;

  const loading =
    result?.key !== requestKey;

  const earning =
    result?.key === requestKey
      ? result.earning
      : null;

  const error =
    result?.key === requestKey
      ? result.error
      : "";

  // Retrieve individual earnings information.

  useEffect(() => {
    const controller =
      new AbortController();

    getVendorEarningById(
      earningId,
      controller.signal
    )
      .then((response) => {
        if (controller.signal.aborted) {
          return;
        }

        setResult({
          key: requestKey,

          earning: response.earning,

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

          earning: null,

          error:
            getVendorEarningErrorMessage(
              requestError
            ),
        });
      });

    return () => {
      controller.abort();
    };
  }, [earningId, requestKey]);

  const handleRefresh = () => {
    setRefreshKey(
      (previous) => previous + 1
    );
  };

  return (
    <div className="min-w-0 space-y-6">

      {/* Back navigation */}

      <Link
        href="/earnings"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#164E41] hover:underline"
      >
        <ArrowLeft size={16} />

        Back to Earnings
      </Link>

      {/* Loading */}

      {loading && (
        <div
          role="status"
          className="flex min-h-[50vh] flex-col items-center justify-center gap-4"
        >
          <LoaderCircle
            size={30}
            className="animate-spin text-[#164E41]"
          />

          <p className="text-sm text-gray-500">
            Loading earnings details...
          </p>
        </div>
      )}

      {/* Error */}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-white p-8 text-center"
        >
          <AlertCircle
            size={32}
            className="mx-auto mb-4 text-red-600"
          />

          <h2 className="text-lg font-semibold text-[#292D29]">
            Unable to Load Earnings Details
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {error}
          </p>

          <button
            type="button"
            onClick={handleRefresh}
            className="mt-5 rounded-xl bg-[#164E41] px-5 py-2.5 text-sm font-medium text-white"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Earnings information */}

      {!loading && earning && (
        <>
          {/* Page heading */}

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-semibold text-[#292D29] sm:text-3xl">
                Earnings Details
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                {earning.fulfillmentNumber ??
                  "Fulfillment unavailable"}
              </p>

              <EarningStatusBadge
                status={earning.status}
                className="mt-3"
              />
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#E7E5DC] bg-white px-4 py-2.5 text-sm font-medium text-[#164E41] hover:bg-[#F7F4EC]"
            >
              <RefreshCw size={16} />

              Refresh
            </button>
          </div>

          {/* Financial summary */}

          <div className="grid gap-4 sm:grid-cols-3">
            <article className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm">
              <Package
                size={22}
                className="text-[#164E41]"
              />

              <p className="mt-4 text-sm text-gray-500">
                Gross Sales
              </p>

              <h2 className="mt-2 break-words text-2xl font-semibold text-[#292D29]">
                {formatEarningAmount(
                  earning.grossAmountPaise
                )}
              </h2>
            </article>

            <article className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm">
              <Percent
                size={22}
                className="text-[#164E41]"
              />

              <p className="mt-4 text-sm text-gray-500">
                Platform Commission
              </p>

              <h2 className="mt-2 break-words text-2xl font-semibold text-[#292D29]">
                {formatEarningAmount(
                  earning.commissionAmountPaise
                )}
              </h2>
            </article>

            <article className="rounded-2xl bg-[#164E41] p-5 text-white shadow-sm">
              <Wallet size={22} />

              <p className="mt-4 text-sm text-white/80">
                Net Vendor Earnings
              </p>

              <h2 className="mt-2 break-words text-2xl font-semibold">
                {formatEarningAmount(
                  earning.vendorAmountPaise
                )}
              </h2>

              {earning.status === "voided" && (
                <p className="mt-2 text-xs text-white/80">
                  Voided — not payable
                </p>
              )}
            </article>
          </div>

          {/* Product earnings breakdown */}

          <section className="overflow-hidden rounded-2xl border border-[#E7E5DC] bg-white shadow-sm">
            <div className="border-b border-[#E7E5DC] p-5">
              <h2 className="text-lg font-semibold text-[#292D29]">
                Product Earnings Breakdown
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Commission rates recorded at
                the time of purchase.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#F7F4EC]">
                  <tr>
                    {[
                      "Product",
                      "Quantity",
                      "Gross Sales",
                      "Commission Rate",
                      "Commission",
                      "Net Earnings",
                    ].map((heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="px-5 py-4 text-xs font-semibold text-gray-600"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#E7E5DC]">
                  {earning.items.map(
                    (item) => (
                      <tr key={item.productId}>
                        <td className="px-5 py-5 text-sm font-medium text-[#292D29]">
                          {item.name}
                        </td>

                        <td className="px-5 py-5 text-sm text-gray-600">
                          {item.quantity}
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-sm text-gray-600">
                          {formatEarningAmount(
                            item.grossAmountPaise
                          )}
                        </td>

                        <td className="px-5 py-5 text-sm text-gray-600">
                          {formatCommissionRate(
                            item.commissionRate
                          )}
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-sm text-gray-600">
                          {formatEarningAmount(
                            item.commissionAmountPaise
                          )}
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-sm font-semibold text-[#164E41]">
                          {formatEarningAmount(
                            item.vendorAmountPaise
                          )}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>

                <tfoot className="border-t border-[#E7E5DC] bg-[#F7F4EC]">
                  <tr>
                    <td
                      colSpan={2}
                      className="px-5 py-4 text-sm font-semibold text-[#292D29]"
                    >
                      Total
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold">
                      {formatEarningAmount(
                        earning.grossAmountPaise
                      )}
                    </td>

                    <td />

                    <td className="px-5 py-4 text-sm font-semibold">
                      {formatEarningAmount(
                        earning.commissionAmountPaise
                      )}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#164E41]">
                      {formatEarningAmount(
                        earning.vendorAmountPaise
                      )}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* Record information */}

          <section className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-[#292D29]">
              Earnings Information
            </h2>

            <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {[
                {
                  label: "Fulfillment",
                  value:
                    earning.fulfillmentNumber ??
                    "Unavailable",
                },

                {
                  label: "Fulfillment Status",
                  value: formatStatus(
                    earning.fulfillmentStatus
                  ),
                },

                {
                  label: "Currency",
                  value: earning.currency,
                },

                {
                  label: "Earnings Created",
                  value: formatEarningDate(
                    earning.createdAt,
                    true
                  ),
                },

                {
                  label: "Delivered At",
                  value: formatEarningDate(
                    earning.deliveredAt,
                    true
                  ),
                },

                {
                  label: "Eligible At",
                  value: formatEarningDate(
                    earning.eligibleAt,
                    true
                  ),
                },

                {
                  label: "Cancelled At",
                  value: formatEarningDate(
                    earning.cancelledAt,
                    true
                  ),
                },

                {
                  label: "Last Updated",
                  value: formatEarningDate(
                    earning.updatedAt,
                    true
                  ),
                },
              ].map((entry) => (
                <div key={entry.label}>
                  <dt className="text-xs text-gray-500">
                    {entry.label}
                  </dt>

                  <dd className="mt-1 break-words text-sm font-medium text-[#292D29]">
                    {entry.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Voided earnings information */}

          {earning.status === "voided" && (
            <section className="rounded-xl border border-red-200 bg-red-50 p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-red-800">
                <AlertCircle size={18} />

                Earnings Voided
              </h3>

              <p className="mt-3 whitespace-pre-wrap break-words text-sm text-red-700">
                {earning.voidReason ??
                  "This earnings record has been voided."}
              </p>

              <p className="mt-2 text-xs text-red-600">
                Voided on{" "}

                {formatEarningDate(
                  earning.voidedAt,
                  true
                )}
              </p>
            </section>
          )}

          {/* Settlement information */}

          <section className="flex items-start gap-3 rounded-xl border border-[#D9E5D5] bg-[#EEF4EB] p-4">
            <Info
              size={19}
              className="shrink-0 text-[#164E41]"
            />

            <div>
              <h3 className="text-sm font-semibold text-[#164E41]">
                Settlement Information
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                {earning.status === "eligible"
                  ? "Payment collection has been confirmed. These earnings are eligible for future settlement, but do not represent a completed payout."
                  : earning.status === "voided"
                    ? "These earnings are excluded from future settlements."
                    : "These earnings are awaiting delivery and administrative payment confirmation."}
              </p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}