// Earnings lifecycle: collection is independent of payout status.
export const vendorEarningStatuses = [
  "pending_collection", "eligible", "voided",
] as const;

export type VendorEarningStatus = (typeof vendorEarningStatuses)[number];
export type VendorEarningStatusFilter = VendorEarningStatus | "all";

// Settlement state is calculated by the backend using active settlement claims.
export const vendorEarningSettlementStatuses = [
  "not_eligible", "available", "reserved", "paid",
  "no_payment_due", "requires_review",
] as const;

export type VendorEarningSettlementStatus =
  (typeof vendorEarningSettlementStatuses)[number];

export type EarningFulfillmentStatus =
  | "placed" | "processing" | "packed" | "shipped"
  | "out_for_delivery" | "delivered" | "cancelled"
  | "delivery_failed" | "returned";

export interface EarningStatusTotals {
  count: number;
  grossAmountPaise: number;
  commissionAmountPaise: number;
  vendorAmountPaise: number;
}

export interface EarningSettlementTotals {
  count: number;
  vendorAmountPaise: number;
}

export interface VendorEarningsSummary {
  totalSalesPaise: number;
  totalCommissionPaise: number;
  totalVendorEarningsPaise: number;
  pendingCollectionPaise: number;
  // Historical lifecycle total. This is NOT an available payout balance.
  eligibleEarningsPaise: number;
  voidedEarningsPaise: number;
  totalEarningRecords: number;
  availableEarningsPaise: number;
  reservedEarningsPaise: number;
  paidEarningsPaise: number;
  reconciliationRequiredPaise: number;
  bySettlementStatus: Record<VendorEarningSettlementStatus, EarningSettlementTotals>;
  byStatus: Record<VendorEarningStatus, EarningStatusTotals>;
}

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
  settlementStatus: VendorEarningSettlementStatus;
  eligibleAt: string | null;
  voidedAt: string | null;
  voidReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VendorEarningItem {
  productId: string;
  name: string;
  quantity: number;
  commissionRate: number;
  grossAmountPaise: number;
  commissionAmountPaise: number;
  vendorAmountPaise: number;
}

export interface VendorEarningDetails extends VendorEarning {
  fulfillmentStatus: EarningFulfillmentStatus;
  calculationVersion: 1;
  items: VendorEarningItem[];
  deliveredAt: string | null;
  cancelledAt: string | null;
}

// Existing backend filters are lifecycle filters, not settlement filters.
export interface VendorEarningFilters {
  page?: number;
  limit?: number;
  status?: VendorEarningStatusFilter;
}

export interface VendorEarningPagination {
  currentPage: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface VendorEarningsResponse {
  success: true;
  message: string;
  currency: "INR";
  summary: VendorEarningsSummary;
  earnings: VendorEarning[];
  pagination: VendorEarningPagination;
  filters: { status: VendorEarningStatusFilter };
}

export interface VendorEarningDetailsResponse {
  success: true;
  message: string;
  earning: VendorEarningDetails;
}

export interface VendorEarningApiError {
  success: false;
  message: string;
  code?: string;
  errors?: Record<string, string[] | undefined>;
}
