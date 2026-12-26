import axios from "axios";
import api from "@/lib/api";
import { vendorEarningSettlementStatuses } from "@/types/earning";
import type {
  VendorEarningFilters,
  VendorEarningsResponse,
  VendorEarningDetailsResponse,
  VendorEarningApiError,
  VendorEarning,
  VendorEarningsSummary,
} from "@/types/earning";

const EARNING_ENDPOINT = "/vendor/earnings";

// Fail closed if the deployed backend predates settlement-aware responses.
// Do not default missing settlement totals to zero, or infer availability
// from an earning's original "eligible" lifecycle status.
class SettlementResponseError extends Error {
  constructor() {
    super("Settlement information is missing or invalid. Please contact support or try again after the backend is updated.");
    this.name = "SettlementResponseError";
  }
}

const validAmount = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0;

const assertSettlementSummary = (summary: VendorEarningsSummary) => {
  const fields = [
    "totalSalesPaise", "totalCommissionPaise", "totalVendorEarningsPaise",
    "pendingCollectionPaise", "eligibleEarningsPaise", "voidedEarningsPaise",
    "availableEarningsPaise", "reservedEarningsPaise", "paidEarningsPaise",
    "reconciliationRequiredPaise", "totalEarningRecords",
  ] as const;

  if (!summary || fields.some((key) => !validAmount(summary[key]))) {
    throw new SettlementResponseError();
  }

  const totals = summary.bySettlementStatus;
  if (!totals || vendorEarningSettlementStatuses.some((status) =>
    !validAmount(totals[status]?.count) ||
    !validAmount(totals[status]?.vendorAmountPaise)
  )) {
    throw new SettlementResponseError();
  }

  if (
    summary.availableEarningsPaise !== totals.available.vendorAmountPaise ||
    summary.reservedEarningsPaise !== totals.reserved.vendorAmountPaise ||
    summary.paidEarningsPaise !== totals.paid.vendorAmountPaise ||
    summary.reconciliationRequiredPaise !== totals.requires_review.vendorAmountPaise
  ) throw new SettlementResponseError();
};

const assertSettlementRecord = (earning: VendorEarning) => {
  if (
    !earning ||
    !vendorEarningSettlementStatuses.includes(earning.settlementStatus) ||
    !validAmount(earning.grossAmountPaise) ||
    !validAmount(earning.commissionAmountPaise) ||
    !validAmount(earning.vendorAmountPaise) ||
    (["available", "reserved", "paid", "no_payment_due"].includes(earning.settlementStatus)
      && earning.status !== "eligible")
  ) {
    throw new SettlementResponseError();
  }
};

export const getVendorEarnings = async (
  filters: VendorEarningFilters = {},
  signal?: AbortSignal
): Promise<VendorEarningsResponse> => {
  const response = await api.get<VendorEarningsResponse>(EARNING_ENDPOINT, {
    params: filters,
    signal,
  });
  const data = response.data;
  if (data?.success !== true || !Array.isArray(data.earnings)) {
    throw new SettlementResponseError();
  }
  assertSettlementSummary(data.summary);
  data.earnings.forEach(assertSettlementRecord);
  return data;
};

export const getVendorEarningById = async (
  earningId: string,
  signal?: AbortSignal
): Promise<VendorEarningDetailsResponse> => {
  const response = await api.get<VendorEarningDetailsResponse>(
    `${EARNING_ENDPOINT}/${encodeURIComponent(earningId)}`,
    { signal }
  );
  if (response.data?.success !== true) throw new SettlementResponseError();
  assertSettlementRecord(response.data.earning);
  return response.data;
};

export const getVendorEarningApiError = (
  error: unknown
): VendorEarningApiError | null => {
  if (axios.isAxiosError<VendorEarningApiError>(error)) {
    const data = error.response?.data;
    if (data && data.success === false && typeof data.message === "string") {
      return data;
    }
  }
  return null;
};

export const isEarningRequestCancelled = (error: unknown): boolean =>
  axios.isCancel(error) ||
  (axios.isAxiosError(error) && error.code === "ERR_CANCELED");

export const getVendorEarningErrorMessage = (
  error: unknown,
  fallback = "Unable to retrieve earnings. Please try again."
): string => {
  if (error instanceof SettlementResponseError) return error.message;
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 401) return "Your session has expired. Please sign in again.";
    if (status === 403) return "Vendor access is required.";
    if (status === 404) return "Earnings record not found.";

    const apiError = getVendorEarningApiError(error);
    if (apiError) return apiError.message;

    if (!error.response) return "Unable to connect to the server. Please check your connection.";
  }
  return fallback;
};
