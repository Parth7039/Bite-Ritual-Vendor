"use client";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import type {
  VendorEarningPagination,
} from "@/types/earning";

interface EarningsPaginationProps {
  pagination: VendorEarningPagination;

  busy?: boolean;

  onPageChange: (page: number) => void;
}

const buttonClass =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E7E5DC] bg-white px-3 py-2 text-xs font-medium text-[#292D29] transition hover:bg-[#F7F4EC] disabled:cursor-not-allowed disabled:opacity-40";

export default function EarningsPagination({
  pagination,
  busy = false,
  onPageChange,
}: EarningsPaginationProps) {
  const {
    currentPage,
    totalPages,
    totalItems,
    limit,
    hasNextPage,
    hasPreviousPage,
  } = pagination;

  // Match the backend page validation limit.

  const maximumPage = Math.min(
    totalPages,
    1000
  );

  const start =
    (currentPage - 1) * limit + 1;

  const end = Math.min(
    currentPage * limit,
    totalItems
  );

  const hasRecords =
    totalItems > 0 && start <= end;

  return (
    <section className="flex flex-col items-center justify-between gap-4 rounded-xl border border-[#E7E5DC] bg-white px-5 py-4 sm:flex-row">
      <div className="text-xs text-gray-500">
        {hasRecords ? (
          <>
            Showing{" "}

            <span className="font-semibold text-[#292D29]">
              {start}–{end}
            </span>

            {" "}of{" "}

            <span className="font-semibold text-[#292D29]">
              {totalItems}
            </span>

            {" "}records
          </>
        ) : (
          "No records on this page"
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={
            busy || !hasPreviousPage
          }
          onClick={() =>
            onPageChange(
              Math.max(1, currentPage - 1)
            )
          }
          className={buttonClass}
        >
          <ChevronLeft size={15} />

          Previous
        </button>

        <span className="whitespace-nowrap text-xs font-medium text-gray-600">
          Page {currentPage} of {maximumPage}
        </span>

        <button
          type="button"
          disabled={
            busy ||
            !hasNextPage ||
            currentPage >= maximumPage
          }
          onClick={() =>
            onPageChange(currentPage + 1)
          }
          className={buttonClass}
        >
          Next

          <ChevronRight size={15} />
        </button>
      </div>
    </section>
  );
}