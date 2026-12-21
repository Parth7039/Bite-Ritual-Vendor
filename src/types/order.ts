export const fulfillmentStatuses = [
  "placed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "delivery_failed",
  "returned",
] as const;

export type FulfillmentStatus =
  (typeof fulfillmentStatuses)[number];

export const fulfillmentStatusLabels: Record<
  FulfillmentStatus,
  string
> = {
  placed: "Placed",

  processing: "Processing",

  packed: "Packed",

  shipped: "Shipped",

  out_for_delivery: "Out for Delivery",

  delivered: "Delivered",

  cancelled: "Cancelled",

  delivery_failed: "Delivery Failed",

  returned: "Returned",
};

export interface VendorOrder {
  id: string;

  fulfillmentNumber: string;

  productCount: number;

  subtotal: number;

  status: FulfillmentStatus;

  courierName: string | null;

  trackingNumber: string | null;

  createdAt: string;

  updatedAt: string;
}

export interface VendorOrderFilters {
  page?: number;

  limit?: number;

  status?: FulfillmentStatus;

  search?: string;
}

export interface VendorOrderPagination {
  currentPage: number;

  limit: number;

  totalItems: number;

  totalPages: number;

  hasNextPage: boolean;

  hasPreviousPage: boolean;
}

export interface VendorOrdersResponse {
  success: true;

  message: string;

  orders: VendorOrder[];

  pagination: VendorOrderPagination;

  filters: {
    status: FulfillmentStatus | null;

    search: string;
  };
}

export interface VendorOrderApiError {
  success: false;

  message: string;

  code?: string;

  errors?: Record<
    string,
    string[] | undefined
  >;
}