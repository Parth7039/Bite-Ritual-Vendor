
"use client";

import {
  useState,
  type FormEvent,
} from "react";

import {
  XCircle,
  AlertTriangle,
  LoaderCircle,
} from "lucide-react";

import type {
  VendorOrderDetails,
  CancelVendorOrderPayload,
} from "@/types/order";

interface OrderCancellationProps {
  order: VendorOrderDetails;

  busy: boolean;

  onCancel: (
    payload: CancelVendorOrderPayload
  ) => Promise<void>;
}

const cancellationReasons = [
  "Product unavailable",
  "Inventory discrepancy",
  "Product damaged during preparation",
  "Unable to fulfill the order",
  "Other",
];

export default function OrderCancellation({
  order,
  busy,
  onCancel,
}: OrderCancellationProps) {
  const [expanded, setExpanded] =
    useState(false);

  const [selectedReason, setSelectedReason] =
    useState("");

  const [additionalDetails, setAdditionalDetails] =
    useState("");

  const [error, setError] =
    useState("");

  // Cancellation is only available before packing.
  // The backend independently checks payment status.

  const canCancel =
    order.paymentMethod === "cod" &&
    (
      order.status === "placed" ||
      order.status === "processing"
    );

  if (!canCancel) {
    return null;
  }

  const reason = [
    selectedReason === "Other"
      ? ""
      : selectedReason,

    additionalDetails.trim(),
  ]
    .filter(Boolean)
    .join(": ");

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (busy || !canCancel) {
      return;
    }

    setError("");

    if (!selectedReason) {
      setError(
        "Please select a cancellation reason."
      );

      return;
    }

    if (
      reason.length < 10 ||
      reason.length > 500
    ) {
      setError(
        "The cancellation reason must contain between 10 and 500 characters."
      );

      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to cancel this fulfillment? This action cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    await onCancel({
      version: order.version,

      reason,
    });
  };

  const resetForm = () => {
    setExpanded(false);

    setSelectedReason("");

    setAdditionalDetails("");

    setError("");
  };

  return (
    <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm sm:p-6">

      <div className="flex items-center gap-2">
        <XCircle
          size={20}
          className="text-red-600"
        />

        <h2 className="font-semibold text-[#292D29]">
          Cancel Fulfillment
        </h2>
      </div>

      <p className="mt-3 text-sm leading-6 text-gray-500">
        Cancel this fulfillment if you are
        unable to prepare the ordered products.
      </p>

      {!expanded ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => setExpanded(true)}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:opacity-50"
        >
          <XCircle size={17} />

          Cancel Order
        </button>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-5 space-y-4"
        >
          {/* Warning */}

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-800">
              <AlertTriangle size={18} />

              Important
            </div>

            <ul className="ml-4 mt-2 list-disc space-y-2 text-xs leading-5 text-amber-700">
              <li>
                This cancellation cannot be undone.
              </li>

              <li>
                Inventory for this fulfillment will
                be restored.
              </li>

              <li>
                Other sellers' fulfillments will not
                be cancelled.
              </li>
            </ul>
          </div>

          {/* Cancellation reason */}

          <div>
            <label
              htmlFor="cancellationReason"
              className="text-sm font-medium text-[#292D29]"
            >
              Cancellation Reason

              <span className="ml-1 text-red-500">
                *
              </span>
            </label>

            <select
              id="cancellationReason"
              required
              disabled={busy}
              value={selectedReason}
              onChange={(event) => {
                setSelectedReason(
                  event.target.value
                );

                setError("");
              }}
              className="mt-2 w-full rounded-xl border border-[#E7E5DC] bg-white px-3 py-3 text-sm outline-none focus:border-[#164E41] disabled:opacity-50"
            >
              <option value="">
                Select a reason
              </option>

              {cancellationReasons.map(
                (reason) => (
                  <option
                    key={reason}
                    value={reason}
                  >
                    {reason}
                  </option>
                )
              )}
            </select>
          </div>

          {/* Additional information */}

          <div>
            <label
              htmlFor="cancellationDetails"
              className="text-sm font-medium text-[#292D29]"
            >
              Additional Details

              {selectedReason === "Other"
                ? (
                    <span className="ml-1 text-red-500">
                      *
                    </span>
                  )
                : (
                    <span className="ml-1 text-xs font-normal text-gray-400">
                      (Optional)
                    </span>
                  )
              }
            </label>

            <textarea
              id="cancellationDetails"
              rows={4}
              maxLength={500}
              required={
                selectedReason === "Other"
              }
              disabled={busy}
              value={additionalDetails}
              onChange={(event) => {
                setAdditionalDetails(
                  event.target.value
                );

                setError("");
              }}
              placeholder="Explain why you cannot fulfill this order..."
              className="mt-2 w-full resize-none rounded-xl border border-[#E7E5DC] px-4 py-3 text-sm outline-none focus:border-[#164E41] disabled:opacity-50"
            />

            <p className={`mt-1 text-right text-xs ${
              reason.length > 500
                ? "text-red-600"
                : "text-gray-400"
            }`}>
              {reason.length}/500
            </p>
          </div>

          {/* Validation error */}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
            >
              {error}
            </div>
          )}

          {/* Actions */}

          <button
            type="submit"
            disabled={
              busy ||
              !selectedReason ||
              reason.length < 10 ||
              reason.length > 500
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <XCircle size={17} />
            )}

            {busy
              ? "Please wait..."
              : "Confirm Cancellation"}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={resetForm}
            className="w-full rounded-xl border border-[#E7E5DC] px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-[#F7F4EC] disabled:opacity-50"
          >
            Keep Order
          </button>
        </form>
      )}

    </section>
  );
}
