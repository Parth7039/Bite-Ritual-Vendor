import {
  fulfillmentStatusLabels,
} from "@/types/order";

import type {
  FulfillmentStatus,
} from "@/types/order";

interface OrderStatusBadgeProps {
  status: FulfillmentStatus;

  className?: string;
}

const statusStyles: Record<
  FulfillmentStatus,
  string
> = {
  placed:
    "border-amber-200 bg-amber-50 text-amber-800",

  processing:
    "border-blue-200 bg-blue-50 text-blue-700",

  packed:
    "border-violet-200 bg-violet-50 text-violet-700",

  shipped:
    "border-indigo-200 bg-indigo-50 text-indigo-700",

  out_for_delivery:
    "border-cyan-200 bg-cyan-50 text-cyan-800",

  delivered:
    "border-green-200 bg-green-50 text-green-700",

  cancelled:
    "border-red-200 bg-red-50 text-red-700",

  delivery_failed:
    "border-red-200 bg-red-50 text-red-700",

  returned:
    "border-gray-200 bg-gray-100 text-gray-700",
};

export default function OrderStatusBadge({
  status,

  className = "",
}: OrderStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${
        statusStyles[status] ??
        "border-gray-200 bg-gray-50 text-gray-600"
      } ${className}`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full bg-current"
      />

      {fulfillmentStatusLabels[status] ?? status}
    </span>
  );
}