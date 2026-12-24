"use client";

import { ListFilter } from "lucide-react";

import type {
  VendorEarningStatusFilter,
} from "@/types/earning";

interface EarningsFiltersProps {
  status: VendorEarningStatusFilter;

  limit: number;

  busy?: boolean;

  onStatusChange: (
    status: VendorEarningStatusFilter
  ) => void;

  onLimitChange: (limit: number) => void;
}

const inputClass =
  "w-full rounded-xl border border-[#E7E5DC] bg-white px-4 py-2.5 text-sm text-[#292D29] outline-none transition focus:border-[#164E41] focus:ring-2 focus:ring-[#164E41]/10 disabled:opacity-50";

export default function EarningsFilters({
  status,
  limit,
  busy = false,
  onStatusChange,
  onLimitChange,
}: EarningsFiltersProps) {
  return (
    <section className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-2">
        <ListFilter
          size={18}
          className="text-[#164E41]"
        />

        <h3 className="text-sm font-semibold text-[#292D29]">
          Filter Earnings
        </h3>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:max-w-xl">
        <div>
          <label
            htmlFor="earningStatus"
            className="mb-2 block text-xs font-medium text-gray-600"
          >
            Earnings Status
          </label>

          <select
            id="earningStatus"
            value={status}
            disabled={busy}
            onChange={(event) =>
              onStatusChange(
                event.target.value as VendorEarningStatusFilter
              )
            }
            className={inputClass}
          >
            <option value="all">
              All Statuses
            </option>

            <option value="pending_collection">
              Pending Collection
            </option>

            <option value="eligible">
              Eligible
            </option>

            <option value="voided">
              Voided
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="earningLimit"
            className="mb-2 block text-xs font-medium text-gray-600"
          >
            Records Per Page
          </label>

          <select
            id="earningLimit"
            value={limit}
            disabled={busy}
            onChange={(event) =>
              onLimitChange(
                Number(event.target.value)
              )
            }
            className={inputClass}
          >
            <option value={10}>
              10 Records
            </option>

            <option value={20}>
              20 Records
            </option>

            <option value={50}>
              50 Records
            </option>
          </select>
        </div>
      </div>
    </section>
  );
}