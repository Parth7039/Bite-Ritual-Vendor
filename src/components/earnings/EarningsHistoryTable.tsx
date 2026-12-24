import Link from "next/link";

import {
  ArrowUpRight,
  Wallet,
} from "lucide-react";

import type {
  VendorEarning,
} from "@/types/earning";

import {
  formatEarningAmount,
  formatEarningDate,
} from "@/utils/earning";

import EarningStatusBadge from "./EarningStatusBadge";

interface EarningsHistoryTableProps {
  earnings: VendorEarning[];
}

export default function EarningsHistoryTable({
  earnings,
}: EarningsHistoryTableProps) {
  if (earnings.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E7E5DC] bg-white px-6 py-16 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#D9E5D5] text-[#164E41]">
          <Wallet size={28} />
        </div>

        <h3 className="text-lg font-semibold text-[#292D29]">
          No earnings records found
        </h3>

        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
          Your earnings will appear here when
          customers purchase your products.
        </p>
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E7E5DC] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="border-b border-[#E7E5DC] bg-[#F7F4EC]">
            <tr>
              {[
                "Fulfillment",
                "Gross Sales",
                "Commission",
                "Net Earnings",
                "Status",
                "Date",
                "Action",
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
            {earnings.map((earning) => (
              <tr
                key={earning.id}
                className="transition hover:bg-[#F7F4EC]/50"
              >
                <td className="px-5 py-5">
                  <p className="text-sm font-semibold text-[#292D29]">
                    {earning.fulfillmentNumber ??
                      "Fulfillment unavailable"}
                  </p>
                </td>

                <td className="whitespace-nowrap px-5 py-5 text-sm text-gray-700">
                  {formatEarningAmount(
                    earning.grossAmountPaise
                  )}
                </td>

                <td className="whitespace-nowrap px-5 py-5 text-sm text-gray-500">
                  {formatEarningAmount(
                    earning.commissionAmountPaise
                  )}
                </td>

                <td className="whitespace-nowrap px-5 py-5 text-sm font-semibold text-[#164E41]">
                  {formatEarningAmount(
                    earning.vendorAmountPaise
                  )}
                </td>

                <td className="px-5 py-5">
                  <EarningStatusBadge
                    status={earning.status}
                  />
                </td>

                <td className="whitespace-nowrap px-5 py-5 text-xs text-gray-500">
                  {formatEarningDate(
                    earning.createdAt
                  )}
                </td>

                <td className="px-5 py-5">
                  <Link
                    href={`/earnings/${earning.id}`}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#164E41] hover:underline"
                  >
                    View Details

                    <ArrowUpRight size={14} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}