// Supported earnings statuses.

export const vendorEarningStatuses = [
  "pending_collection",
  "eligible",
  "voided",
] as const;

export type VendorEarningStatus =
  (typeof vendorEarningStatuses)[number];

export type VendorEarningStatusFilter =
  VendorEarningStatus | "all";

// Fulfillment status.

export type EarningFulfillmentStatus =
  | "placed"
  | "processing"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "delivery_failed"
  | "returned";

// Individual status totals.

export interface EarningStatusTotals {
  count: number;

  grossAmountPaise: number;

  commissionAmountPaise: number;

  vendorAmountPaise: number;
}

// Overall financial summary.

export interface VendorEarningsSummary {
  totalSalesPaise: number;

  totalCommissionPaise: number;

  totalVendorEarningsPaise: number;

  pendingCollectionPaise: number;

  eligibleEarningsPaise: number;

  voidedEarningsPaise: number;

  totalEarningRecords: number;

  byStatus: Record<
    VendorEarningStatus,
    EarningStatusTotals
  >;
}

// Individual earnings listing record.

export interface VendorEarning {
  id: string;

  orderId: string;

  fulfillmentId: string;

  fulfillmentNumber: string | null;

  currency: "INR";

  grossAmountPaise: number;

  commissionAmountPaise: number;

  vendorAmountPaise: number;

  status: VendorEarningStatus;

  eligibleAt: string | null;

  voidedAt: string | null;

  voidReason: string | null;

  createdAt: string;

  updatedAt: string;
}

// Product-level earnings snapshot.

export interface VendorEarningItem {
  productId: string;

  name: string;

  quantity: number;

  commissionRate: number;

  grossAmountPaise: number;

  commissionAmountPaise: number;

  vendorAmountPaise: number;
}

// Detailed individual earnings record.

export interface VendorEarningDetails
  extends VendorEarning {
  fulfillmentStatus: EarningFulfillmentStatus;

  calculationVersion: 1;

  items: VendorEarningItem[];

  deliveredAt: string | null;

  cancelledAt: string | null;
}

// Earnings listing filters.

export interface VendorEarningFilters {
  page?: number;

  limit?: number;

  status?: VendorEarningStatusFilter;
}

// Pagination information.

export interface VendorEarningPagination {
  currentPage: number;

  limit: number;

  totalItems: number;

  totalPages: number;

  hasNextPage: boolean;

  hasPreviousPage: boolean;
}

// Earnings listing API response.

export interface VendorEarningsResponse {
  success: true;

  message: string;

  currency: "INR";

  summary: VendorEarningsSummary;

  earnings: VendorEarning[];

  pagination: VendorEarningPagination;

  filters: {
    status: VendorEarningStatusFilter;
  };
}

// Individual earnings details API response.

export interface VendorEarningDetailsResponse {
  success: true;

  message: string;

  earning: VendorEarningDetails;
}

// Structured API error.

export interface VendorEarningApiError {
  success: false;

  message: string;

  code?: string;

  errors?: Record<
    string,
    string[] | undefined
  >;
}