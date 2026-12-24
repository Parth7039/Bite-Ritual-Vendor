export default function EarningsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading earnings information"
      className="space-y-6"
    >
      <span className="sr-only">
        Loading earnings information...
      </span>

      {/* Summary cards */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map(
          (_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm"
            >
              <div className="h-11 w-11 rounded-xl bg-gray-200" />

              <div className="mt-5 h-3 w-28 rounded bg-gray-200" />

              <div className="mt-3 h-7 w-36 max-w-full rounded bg-gray-200" />

              <div className="mt-3 h-3 w-full rounded bg-gray-100" />
            </div>
          )
        )}
      </div>

      {/* Filters */}

      <div className="animate-pulse rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm">
        <div className="mb-5 h-4 w-28 rounded bg-gray-200" />

        <div className="grid gap-4 sm:grid-cols-2 lg:max-w-xl">
          {Array.from({ length: 2 }).map(
            (_, index) => (
              <div key={index}>
                <div className="mb-2 h-3 w-24 rounded bg-gray-200" />

                <div className="h-11 rounded-xl bg-gray-100" />
              </div>
            )
          )}
        </div>
      </div>

      {/* Earnings table */}

      <div className="overflow-hidden rounded-2xl border border-[#E7E5DC] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <div className="min-w-[850px]">
            <div className="grid grid-cols-7 gap-5 border-b border-[#E7E5DC] bg-[#F7F4EC] px-5 py-4">
              {Array.from({ length: 7 }).map(
                (_, index) => (
                  <div
                    key={index}
                    className="h-3 animate-pulse rounded bg-gray-200"
                  />
                )
              )}
            </div>

            {Array.from({ length: 5 }).map(
              (_, rowIndex) => (
                <div
                  key={rowIndex}
                  className="grid animate-pulse grid-cols-7 items-center gap-5 border-b border-gray-100 px-5 py-6 last:border-b-0"
                >
                  {Array.from({ length: 7 }).map(
                    (_, columnIndex) => (
                      <div
                        key={columnIndex}
                        className={`h-4 bg-gray-100 ${
                          columnIndex === 4
                            ? "rounded-full"
                            : "rounded"
                        }`}
                      />
                    )
                  )}
                </div>
              )
            )}
          </div>
        </div>
      </div>

      {/* Pagination */}

      <div className="flex animate-pulse items-center justify-between rounded-xl border border-[#E7E5DC] bg-white p-4">
        <div className="h-3 w-32 rounded bg-gray-200" />

        <div className="h-8 w-40 rounded-lg bg-gray-100" />
      </div>
    </div>
  );
}