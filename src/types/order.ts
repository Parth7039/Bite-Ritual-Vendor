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

// Individual ordered product.

export interface VendorOrderItem {
  productId: string;
  name: string;
  slug: string;
  image: string | null;

  quantity: number;
  unitPrice: number;
  totalPrice: number;

  commissionRate: number | null;
}

// Delivery address.

export interface VendorOrderShippingAddress {
  fullName: string;
  phone: string;

  addressLine1: string;
  addressLine2?: string;

  city: string;
  state: string;
  postalCode: string;
  country: string;
}

// Fulfillment tracking history.

export interface VendorOrderTrackingEvent {
  status: string;
  description: string;
  timestamp: string;
}

// Complete vendor fulfillment details.

export interface VendorOrderDetails {
  id: string;

  version: number;

  fulfillmentNumber: string;
  orderNumber: string;

  ownershipType: "vendor";

  status: FulfillmentStatus;

  items: VendorOrderItem[];

  totalQuantity: number;
  subtotal: number;

  paymentMethod: string;

  shippingAddress:
    | VendorOrderShippingAddress
    | null;

  courierName: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;

  trackingHistory: VendorOrderTrackingEvent[];

  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;

  cancellationReason: string | null;

  createdAt: string;
  updatedAt: string;
}

// Individual order API response.

export interface VendorOrderDetailsResponse {
  success: true;
  message: string;
  order: VendorOrderDetails;
}

// Supported vendor status updates.

export type VendorOrderStatusUpdate =
  | "processing"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "delivery_failed";

// Regular status updates.

export interface StandardOrderStatusPayload {
  status: Exclude<
    VendorOrderStatusUpdate,
    "shipped"
  >;

  version: number;
}

// Shipment confirmation request.

export interface ShipmentOrderStatusPayload {
  status: "shipped";

  version: number;

  courierName: string;

  trackingNumber: string;

  trackingUrl?: string;
}

// Combined status update payload.

export type UpdateVendorOrderStatusPayload =
  | StandardOrderStatusPayload
  | ShipmentOrderStatusPayload;

// Status update response.

export interface UpdateVendorOrderStatusResponse {
  success: true;

  message: string;

  order: {
    id: string;

    status: FulfillmentStatus;

    version: number;

    updatedAt: string;
  };
}

// Vendor cancellation request.

export interface CancelVendorOrderPayload {
  version: number;

  reason: string;
}

// Vendor cancellation response.

export interface CancelVendorOrderResponse {
  success: true;

  message: string;

  order: {
    id: string;

    status: "cancelled";
  };
}