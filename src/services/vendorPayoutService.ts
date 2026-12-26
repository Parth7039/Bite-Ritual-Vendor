import axios from "axios";
import api from "@/lib/api";

export const payoutStatuses = ["prepared", "transfer_in_progress", "paid", "cancelled"] as const;
export type PayoutStatus = typeof payoutStatuses[number];
export type PayoutStatusFilter = PayoutStatus | "all";

export interface PayoutAmounts {
  grossAmountPaise: number;
  commissionAmountPaise: number;
  vendorAmountPaise: number;
}
export interface PayoutBalanceSummary {
  pendingCollectionPaise: number;
  eligibleEarningsPaise: number;
  availableEarningsPaise: number;
  reservedEarningsPaise: number;
  paidEarningsPaise: number;
  reconciliationRequiredPaise: number;
}
export interface VendorPayout extends PayoutAmounts {
  id: string;
  currency: "INR";
  settlementNumber: string;
  status: PayoutStatus;
  itemCount: number;
  preparedAt: string;
  transferStartedAt: string | null;
  paidAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
}
export interface VendorPayoutItem extends PayoutAmounts {
  earningId: string;
  fulfillmentId: string;
  eligibleAt: string;
}
export interface VendorPayoutDetail extends VendorPayout { items: VendorPayoutItem[] }
export interface PayoutPagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  limit: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}
export interface VendorPayoutListResponse {
  success: true;
  currency: "INR";
  settlements: VendorPayout[];
  pagination: PayoutPagination;
  filters: { status: PayoutStatusFilter };
}

const BASE = "/vendor/earnings/settlements";

export const getVendorPayoutBalances = async (signal?: AbortSignal) => {
  const response = await api.get<{ success: true; summary: PayoutBalanceSummary }>(
    "/vendor/earnings", { params: { page: 1, limit: 1 }, signal }
  );
  const summary = response.data.summary;
  // Do not silently show zero balances if the deployed backend is outdated.
  const keys = [
    "pendingCollectionPaise", "eligibleEarningsPaise", "availableEarningsPaise",
    "reservedEarningsPaise", "paidEarningsPaise", "reconciliationRequiredPaise",
  ] as const;
  if (!summary || keys.some((key) => !Number.isSafeInteger(summary[key]) || summary[key] < 0)) {
    throw new Error("Settlement balance response is missing or invalid.");
  }
  return summary;
};
export const getVendorPayouts = async (status: PayoutStatusFilter, page: number, signal?: AbortSignal) =>
  (await api.get<VendorPayoutListResponse>(BASE, { params: { status, page, limit: 20 }, signal })).data;

export const getVendorPayoutById = async (id: string, signal?: AbortSignal) =>
  (await api.get<{ success: true; settlement: VendorPayoutDetail }>(`${BASE}/${encodeURIComponent(id)}`, { signal })).data.settlement;

export function getPayoutError(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (error.response?.status === 401) return "Your session has expired. Please sign in again.";
    if (error.response?.status === 403) return "You do not have access to these settlement records.";
    if (error.response?.data?.message) return error.response.data.message;
    if (!error.response) return "Unable to reach the server. Please try again.";
  }
  return "Unable to load settlement information. Check that the latest backend is deployed.";
}
