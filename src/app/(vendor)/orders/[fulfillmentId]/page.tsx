
"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import {
  useParams,
  useRouter,
} from "next/navigation";

import axios from "axios";

import {
  ArrowLeft,
  RefreshCw,
  Package,
  MapPin,
  Truck,
  CreditCard,
  Clock3,
  AlertCircle,
  ExternalLink,
  LoaderCircle,
  PackageCheck,
  CheckCircle2,
} from "lucide-react";

import {
  getVendorOrderById,
  getVendorOrderErrorMessage,
  isOrderRequestCancelled,
  updateVendorOrderStatus,
} from "@/services/orderService";

import type {
  VendorOrderDetails,
  VendorOrderStatusUpdate,
} from "@/types/order";

import OrderStatusBadge from "@/components/orders/OrderStatusBadge";

// Currency formatting.

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

// Date formatting.

const formatDate = (
  value?: string | null
) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatStatus = (status: string) =>
  status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );

// Only allow HTTPS external tracking links.

const getSafeTrackingUrl = (
  value: string | null
): string | null => {
  if (!value) return null;

  try {
    const url = new URL(value);

    return url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
};

const cardClass =
  "rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm sm:p-6";

export default function VendorOrderDetailsPage() {
  const params = useParams<{
    fulfillmentId: string;
  }>();

  const router = useRouter();

  const fulfillmentId = params.fulfillmentId;

  const [order, setOrder] =
    useState<VendorOrderDetails | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

    const [updatingStatus, setUpdatingStatus] =
      useState(false);

    const [mutationError, setMutationError] =
      useState("");

    const [mutationSuccess, setMutationSuccess] =
      useState("");

  useEffect(() => {
    if (!fulfillmentId) return;

    const controller = new AbortController();

    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await getVendorOrderById(
            fulfillmentId,
            controller.signal
          );

        if (!controller.signal.aborted) {
          setOrder(response.order);
        }
      } catch (err) {
        if (
          controller.signal.aborted ||
          isOrderRequestCancelled(err)
        ) {
          return;
        }

        if (
          axios.isAxiosError(err) &&
          err.response?.status === 401
        ) {
          router.replace("/login");
          return;
        }

        setOrder(null);

        setError(
          getVendorOrderErrorMessage(
            err,
            "Unable to retrieve order details."
          )
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void fetchOrder();

    return () => {
      controller.abort();
    };
  }, [
    fulfillmentId,
    refreshKey,
    router,
  ]);

  const refreshOrder = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const handleStatusUpdate = async (
  status: VendorOrderStatusUpdate
) => {
  if (!order || updatingStatus) {
    return;
  }

  // Prevent unsupported transitions.

  const isAllowed =
    (
      order.status === "placed" &&
      status === "processing"
    ) ||
    (
      order.status === "processing" &&
      status === "packed"
    );

  if (!isAllowed) {
    return;
  }

  const confirmationMessage =
    status === "processing"
      ? "Start processing this order?"
      : "Confirm that all products in this fulfillment have been packed and are ready for shipment?";

  const confirmed = window.confirm(
    confirmationMessage
  );

  if (!confirmed) {
    return;
  }

  try {
    setUpdatingStatus(true);

    setMutationError("");
    setMutationSuccess("");

    const response =
      await updateVendorOrderStatus(
        order.id,
        {
          status,
          version: order.version,
        }
      );

    setMutationSuccess(
      response.message
    );

    // Retrieve the latest order and tracking history.

    refreshOrder();

  } catch (error) {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401
    ) {
      router.replace("/login");
      return;
    }

    setMutationError(
      getVendorOrderErrorMessage(
        error,
        "Unable to update the order status."
      )
    );

    // Refresh outdated order information.

    if (
      axios.isAxiosError(error) &&
      error.response?.status === 409
    ) {
      refreshOrder();
    }

  } finally {
    setUpdatingStatus(false);
  }
};

  // Loading state.

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <LoaderCircle
          size={32}
          className="animate-spin text-[#164E41]"
        />

        <p className="mt-4 text-sm text-gray-500">
          Loading order details...
        </p>
      </div>
    );
  }

  // Error state.

  if (error || !order) {
    return (
      <div className="space-y-6">
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#164E41]"
        >
          <ArrowLeft size={17} />
          Back to Orders
        </Link>

        <div className={`${cardClass} py-16 text-center`}>
          <AlertCircle
            size={36}
            className="mx-auto text-red-500"
          />

          <h2 className="mt-4 font-semibold text-[#292D29]">
            Unable to retrieve order
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {error || "Order not found."}
          </p>

          <button
            type="button"
            onClick={refreshOrder}
            className="mt-6 rounded-xl bg-[#164E41] px-5 py-3 text-sm font-medium text-white"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const address = order.shippingAddress;

  const trackingUrl =
    getSafeTrackingUrl(order.trackingUrl);

  const trackingEvents = [
    ...order.trackingHistory,
  ].sort(
    (a, b) =>
      new Date(b.timestamp).getTime() -
      new Date(a.timestamp).getTime()
  );

  return (
    <div className="space-y-6 text-[#292D29]">

      {/* Navigation */}

      <Link
        href="/orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#164E41] hover:underline"
      >
        <ArrowLeft size={17} />
        Back to Orders
      </Link>

      {/* Order header */}

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold sm:text-3xl">
            {order.fulfillmentNumber}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Customer order: {order.orderNumber}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Placed on {formatDate(order.createdAt)}
          </p>

          <div className="mt-3">
            <OrderStatusBadge
              status={order.status}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={refreshOrder}
          disabled={updatingStatus}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7E5DC] bg-white px-4 py-2.5 text-sm font-medium hover:bg-[#F7F4EC]"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Status update success */}

{mutationSuccess && (
  <div
    role="status"
    className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
  >
    <CheckCircle2
      size={19}
      className="shrink-0"
    />

    <p>{mutationSuccess}</p>
  </div>
)}

{/* Status update error */}

{mutationError && (
  <div
    role="alert"
    className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
  >
    <AlertCircle
      size={19}
      className="shrink-0"
    />

    <p>{mutationError}</p>
  </div>
)}

      {/* Cancellation information */}

      {order.status === "cancelled" && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <div className="flex items-center gap-2 font-semibold text-red-700">
            <AlertCircle size={18} />
            Order Cancelled
          </div>

          <p className="mt-2 text-sm text-red-600">
            {order.cancellationReason ||
              "This fulfillment has been cancelled."}
          </p>

          {order.cancelledAt && (
            <p className="mt-2 text-xs text-red-500">
              {formatDate(order.cancelledAt)}
            </p>
          )}
        </div>
      )}

      {/* Summary cards */}

      <div className="grid gap-4 sm:grid-cols-3">

        <div className={cardClass}>
          <Package
            size={21}
            className="text-[#164E41]"
          />

          <p className="mt-4 text-sm text-gray-500">
            Total Quantity
          </p>

          <p className="mt-1 text-2xl font-semibold">
            {order.totalQuantity}
          </p>
        </div>

        <div className={cardClass}>
          <CreditCard
            size={21}
            className="text-[#164E41]"
          />

          <p className="mt-4 text-sm text-gray-500">
            Product Subtotal
          </p>

          <p className="mt-1 text-2xl font-semibold">
            {formatCurrency(order.subtotal)}
          </p>
        </div>

        <div className={cardClass}>
          <CreditCard
            size={21}
            className="text-[#164E41]"
          />

          <p className="mt-4 text-sm text-gray-500">
            Payment Method
          </p>

          <p className="mt-1 text-xl font-semibold">
            {order.paymentMethod === "cod"
              ? "Cash on Delivery"
              : formatStatus(order.paymentMethod)}
          </p>
        </div>

      </div>

      {/* Main content */}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">

        <div className="space-y-6">

          {/* Ordered products */}

          <section className={cardClass}>
            <div className="flex items-center gap-2">
              <Package
                size={20}
                className="text-[#164E41]"
              />

              <h2 className="text-lg font-semibold">
                Ordered Products
              </h2>
            </div>

            <div className="mt-5 divide-y divide-[#E7E5DC]">

              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-wrap items-center gap-4 py-5 first:pt-0"
                >
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F7F4EC]">

                    {item.image ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package
                        size={26}
                        className="text-[#164E41]"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {formatCurrency(item.unitPrice)}
                      {" × "}
                      {item.quantity}
                    </p>

                    {item.commissionRate !== null && (
                      <p className="mt-2 text-xs text-gray-500">
                        Order commission rate:{" "}
                        {item.commissionRate}%
                      </p>
                    )}
                  </div>

                  <p className="font-semibold">
                    {formatCurrency(item.totalPrice)}
                  </p>
                </div>
              ))}

            </div>

            <div className="flex items-center justify-between border-t border-[#E7E5DC] pt-5">
              <p className="text-sm font-medium">
                Product Subtotal
              </p>

              <p className="text-lg font-semibold text-[#164E41]">
                {formatCurrency(order.subtotal)}
              </p>
            </div>
          </section>

          {/* Tracking timeline */}

          <section className={cardClass}>
            <div className="flex items-center gap-2">
              <Clock3
                size={20}
                className="text-[#164E41]"
              />

              <h2 className="text-lg font-semibold">
                Order Activity
              </h2>
            </div>

            {trackingEvents.length === 0 ? (
              <p className="mt-5 text-sm text-gray-500">
                No tracking activity recorded yet.
              </p>
            ) : (
              <div className="mt-6">

                {trackingEvents.map((event, index) => (
                  <div
                    key={`${event.timestamp}-${index}`}
                    className="relative flex gap-4 pb-7 last:pb-0"
                  >
                    {index < trackingEvents.length - 1 && (
                      <div className="absolute bottom-0 left-[15px] top-8 w-px bg-[#E7E5DC]" />
                    )}

                    <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      index === 0
                        ? "bg-[#164E41] text-white"
                        : "bg-[#D9E5D5] text-[#164E41]"
                    }`}>
                      <Clock3 size={15} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">
                        {formatStatus(event.status)}
                      </p>

                      <p className="mt-1 text-sm leading-relaxed text-gray-500">
                        {event.description}
                      </p>

                      <p className="mt-2 text-xs text-gray-400">
                        {formatDate(event.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}

              </div>
            )}
          </section>

        </div>

        {/* Right sidebar */}

        <div className="space-y-6">

          {/* Order management */}

<section className={cardClass}>
  <div className="flex items-center gap-2">
    <PackageCheck
      size={20}
      className="text-[#164E41]"
    />

    <h2 className="font-semibold">
      Order Management
    </h2>
  </div>

  <div className="mt-5">
    <p className="mb-2 text-xs text-gray-500">
      Current Status
    </p>

    <OrderStatusBadge
      status={order.status}
    />
  </div>

  {/* Start processing */}

  {order.status === "placed" && (
    <>
      <p className="mt-4 text-sm leading-6 text-gray-500">
        Review the ordered products and
        begin preparing this fulfillment.
      </p>

      <button
        type="button"
        disabled={updatingStatus}
        onClick={() =>
          void handleStatusUpdate(
            "processing"
          )
        }
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#164E41] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#103B32] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {updatingStatus ? (
          <LoaderCircle
            size={17}
            className="animate-spin"
          />
        ) : (
          <Package size={17} />
        )}

        {updatingStatus
          ? "Updating..."
          : "Start Processing"}
      </button>
    </>
  )}

  {/* Mark as packed */}

  {order.status === "processing" && (
    <>
      <p className="mt-4 text-sm leading-6 text-gray-500">
        Once all products have been
        prepared and packaged, mark
        this order as packed.
      </p>

      <button
        type="button"
        disabled={updatingStatus}
        onClick={() =>
          void handleStatusUpdate(
            "packed"
          )
        }
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#164E41] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#103B32] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {updatingStatus ? (
          <LoaderCircle
            size={17}
            className="animate-spin"
          />
        ) : (
          <PackageCheck size={17} />
        )}

        {updatingStatus
          ? "Updating..."
          : "Mark as Packed"}
      </button>
    </>
  )}

  {/* Packed and ready for shipment */}

  {order.status === "packed" && (
    <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-green-800">
        <CheckCircle2 size={18} />

        Ready for Shipment
      </div>

      <p className="mt-2 text-xs leading-6 text-green-700">
        All products have been packed.
        Shipment details can be added
        once shipment management is available.
      </p>
    </div>
  )}

  {/* Other order statuses */}

  {!(
    [
      "placed",
      "processing",
      "packed",
    ] as string[]
  ).includes(order.status) && (
    <p className="mt-4 text-sm leading-6 text-gray-500">
      No processing actions are available
      for the current order status.
    </p>
  )}
</section>

          {/* Shipping address */}

          <section className={cardClass}>
            <div className="flex items-center gap-2">
              <MapPin
                size={20}
                className="text-[#164E41]"
              />

              <h2 className="font-semibold">
                Delivery Address
              </h2>
            </div>

            {address ? (
              <div className="mt-5 space-y-1 text-sm leading-6 text-gray-600">
                <p className="font-semibold text-[#292D29]">
                  {address.fullName}
                </p>

                <p>{address.phone}</p>

                <p className="pt-2">
                  {address.addressLine1}
                </p>

                {address.addressLine2 && (
                  <p>
                    {address.addressLine2}
                  </p>
                )}

                <p>
                  {address.city}, {address.state}
                </p>

                <p>
                  {address.postalCode}
                </p>

                <p>
                  {address.country}
                </p>
              </div>
            ) : (
              <p className="mt-5 text-sm leading-relaxed text-gray-500">
                Delivery information is not available
                for the current order status.
              </p>
            )}
          </section>

          {/* Shipment information */}

          <section className={cardClass}>
            <div className="flex items-center gap-2">
              <Truck
                size={20}
                className="text-[#164E41]"
              />

              <h2 className="font-semibold">
                Shipment Details
              </h2>
            </div>

            <div className="mt-5 space-y-4 text-sm">

              <div>
                <p className="text-xs text-gray-500">
                  Courier
                </p>

                <p className="mt-1 font-medium">
                  {order.courierName || "Not assigned"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Tracking Number
                </p>

                <p className="mt-1 break-all font-medium">
                  {order.trackingNumber ||
                    "Not available"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Shipped On
                </p>

                <p className="mt-1 font-medium">
                  {formatDate(order.shippedAt)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Delivered On
                </p>

                <p className="mt-1 font-medium">
                  {formatDate(order.deliveredAt)}
                </p>
              </div>

            </div>

            {trackingUrl && (
              <a
                href={trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-[#164E41] px-4 py-3 text-sm font-medium text-[#164E41] hover:bg-[#F7F4EC]"
              >
                Track Shipment
                <ExternalLink size={15} />
              </a>
            )}
          </section>

        </div>
      </div>
    </div>
  );
}
