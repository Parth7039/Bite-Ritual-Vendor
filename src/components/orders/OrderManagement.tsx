
"use client";

import {
  useState,
  type FormEvent,
} from "react";

import {
  PackageCheck,
  Truck,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import OrderStatusBadge from "./OrderStatusBadge";

import type {
  VendorOrderDetails,
  UpdateVendorOrderStatusPayload,
  StandardOrderStatusPayload,
  FulfillmentStatus,
} from "@/types/order";

interface OrderManagementProps {
  order: VendorOrderDetails;

  busy: boolean;

  onUpdate: (
    payload: UpdateVendorOrderStatusPayload
  ) => Promise<void>;
}

interface StatusAction {
  status: StandardOrderStatusPayload["status"];

  label: string;

  danger?: boolean;
}

const getStatusActions = (
  status: FulfillmentStatus
): StatusAction[] => {
  switch (status) {
    case "placed":
      return [
        {
          status: "processing",
          label: "Start Processing",
        },
      ];

    case "processing":
      return [
        {
          status: "packed",
          label: "Mark as Packed",
        },
      ];

    case "shipped":
      return [
        {
          status: "out_for_delivery",
          label: "Mark as Out for Delivery",
        },
        {
          status: "delivered",
          label: "Mark as Delivered",
        },
        {
          status: "delivery_failed",
          label: "Report Delivery Failure",
          danger: true,
        },
      ];

    case "out_for_delivery":
      return [
        {
          status: "delivered",
          label: "Mark as Delivered",
        },
        {
          status: "delivery_failed",
          label: "Report Delivery Failure",
          danger: true,
        },
      ];

    case "delivery_failed":
      return [
        {
          status: "out_for_delivery",
          label: "Retry Delivery",
        },
      ];

    default:
      return [];
  }
};

const courierOptions = [
  "Delhivery",
  "Blue Dart",
  "DTDC",
  "India Post",
  "Xpressbees",
  "Ecom Express",
];

const inputClass =
  "mt-2 w-full rounded-xl border border-[#E7E5DC] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#164E41] disabled:opacity-50";

export default function OrderManagement({
  order,
  busy,
  onUpdate,
}: OrderManagementProps) {
  const [courierName, setCourierName] =
    useState("");

  const [trackingNumber, setTrackingNumber] =
    useState("");

  const [trackingUrl, setTrackingUrl] =
    useState("");

  const [formError, setFormError] =
    useState("");

  const actions =
    getStatusActions(order.status);

  const handleShipment = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (busy || order.status !== "packed") {
      return;
    }

    setFormError("");

    const courier = courierName.trim();

    const tracking = trackingNumber.trim();

    const url = trackingUrl.trim();

    if (
      courier.length < 2 ||
      courier.length > 80
    ) {
      setFormError(
        "Enter a valid courier name."
      );

      return;
    }

    if (
      !tracking ||
      tracking.length > 100
    ) {
      setFormError(
        "Enter a valid tracking number."
      );

      return;
    }

    if (url) {
      try {
        const parsedUrl = new URL(url);

        if (
          parsedUrl.protocol !== "https:" ||
          parsedUrl.username ||
          parsedUrl.password ||
          url.length > 500
        ) {
          throw new Error(
            "Invalid tracking URL."
          );
        }
      } catch {
        setFormError(
          "Enter a valid HTTPS tracking URL."
        );

        return;
      }
    }

    await onUpdate({
      status: "shipped",

      version: order.version,

      courierName: courier,

      trackingNumber: tracking,

      ...(url
        ? {
            trackingUrl: url,
          }
        : {}),
    });
  };

  return (
    <section className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm sm:p-6">

      {/* Header */}

      <div className="flex items-center gap-2">
        <PackageCheck
          size={20}
          className="text-[#164E41]"
        />

        <h2 className="font-semibold text-[#292D29]">
          Order Management
        </h2>
      </div>

      {/* Current status */}

      <div className="mt-5">
        <p className="mb-2 text-xs text-gray-500">
          Current Status
        </p>

        <OrderStatusBadge
          status={order.status}
        />
      </div>

      {/* Placed information */}

      {order.status === "placed" && (
        <p className="mt-4 text-sm leading-6 text-gray-500">
          Review the ordered products and
          begin preparing this fulfillment.
        </p>
      )}

      {/* Processing information */}

      {order.status === "processing" && (
        <p className="mt-4 text-sm leading-6 text-gray-500">
          Once all products have been
          packaged, mark this order as packed.
        </p>
      )}

      {/* Shipment form */}

      {order.status === "packed" && (
        <form
          onSubmit={handleShipment}
          className="mt-5 space-y-4 border-t border-[#E7E5DC] pt-5"
        >
          <div className="flex items-center gap-2">
            <Truck
              size={18}
              className="text-[#164E41]"
            />

            <h3 className="text-sm font-semibold">
              Add Shipment Details
            </h3>
          </div>

          <div>
            <label
              htmlFor="courierName"
              className="text-sm font-medium"
            >
              Courier Company
              <span className="ml-1 text-red-500">
                *
              </span>
            </label>

            <input
              id="courierName"
              type="text"
              list="courier-options"
              required
              minLength={2}
              maxLength={80}
              disabled={busy}
              value={courierName}
              onChange={(event) =>
                setCourierName(
                  event.target.value
                )
              }
              placeholder="Select or enter courier"
              className={inputClass}
            />

            <datalist id="courier-options">
              {courierOptions.map(
                (courier) => (
                  <option
                    key={courier}
                    value={courier}
                  />
                )
              )}
            </datalist>
          </div>

          <div>
            <label
              htmlFor="trackingNumber"
              className="text-sm font-medium"
            >
              Tracking / AWB Number
              <span className="ml-1 text-red-500">
                *
              </span>
            </label>

            <input
              id="trackingNumber"
              type="text"
              required
              maxLength={100}
              disabled={busy}
              value={trackingNumber}
              onChange={(event) =>
                setTrackingNumber(
                  event.target.value
                )
              }
              placeholder="Enter tracking number"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="trackingUrl"
              className="text-sm font-medium"
            >
              Tracking URL

              <span className="ml-1 text-xs font-normal text-gray-400">
                (Optional)
              </span>
            </label>

            <input
              id="trackingUrl"
              type="url"
              maxLength={500}
              disabled={busy}
              value={trackingUrl}
              onChange={(event) =>
                setTrackingUrl(
                  event.target.value
                )
              }
              placeholder="https://..."
              className={inputClass}
            />
          </div>

          {formError && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700"
            >
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#164E41] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#103B32] disabled:opacity-50"
          >
            {busy ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Truck size={17} />
            )}

            {busy
              ? "Confirming Shipment..."
              : "Confirm Shipment"}
          </button>

          <p className="text-xs leading-5 text-gray-500">
            Confirm shipment only after the
            package has been handed over
            to the courier.
          </p>
        </form>
      )}

      {/* Delivery failed notice */}

      {order.status === "delivery_failed" && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-800">
            <AlertCircle size={17} />
            Delivery Failed
          </div>

          <p className="mt-2 text-xs leading-6 text-red-700">
            Confirm with the courier before
            initiating another delivery attempt.
          </p>
        </div>
      )}

      {/* Available status actions */}

      {actions.length > 0 && (
        <div className="mt-5 space-y-3">
          {actions.map((action) => (
            <button
              key={action.status}
              type="button"
              disabled={busy}
              onClick={() =>
                void onUpdate({
                  status: action.status,

                  version: order.version,
                })
              }
              className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                action.danger
                  ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                  : "bg-[#164E41] text-white hover:bg-[#103B32]"
              }`}
            >
              {busy ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : action.danger ? (
                <AlertCircle size={17} />
              ) : (
                <PackageCheck size={17} />
              )}

              {action.label}
            </button>
          ))}
        </div>
      )}

      {/* Delivered confirmation */}

      {order.status === "delivered" && (
        <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-green-800">
            <CheckCircle2 size={18} />
            Delivery Completed
          </div>

          <p className="mt-2 text-xs leading-6 text-green-700">
            This fulfillment has been marked
            as delivered.
          </p>
        </div>
      )}

      {/* Inactive order management */}

      {(
        order.status === "cancelled" ||
        order.status === "returned"
      ) && (
        <p className="mt-5 text-sm text-gray-500">
          No further fulfillment actions
          are available for this order.
        </p>
      )}

    </section>
  );
}
