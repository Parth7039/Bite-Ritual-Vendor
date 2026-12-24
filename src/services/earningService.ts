import axios from "axios";

import api from "@/lib/api";

import type {
  VendorEarningFilters,
  VendorEarningsResponse,
  VendorEarningDetailsResponse,
  VendorEarningApiError,
} from "@/types/earning";

// Base vendor earnings endpoint.

const EARNING_ENDPOINT =
  "/vendor/earnings";

// GET /api/vendor/earnings

export const getVendorEarnings = async (
  filters: VendorEarningFilters = {},

  signal?: AbortSignal
): Promise<VendorEarningsResponse> => {
  const response =
    await api.get<VendorEarningsResponse>(
      EARNING_ENDPOINT,

      {
        params: filters,

        signal,
      }
    );

  return response.data;
};

// GET /api/vendor/earnings/:earningId

export const getVendorEarningById = async (
  earningId: string,

  signal?: AbortSignal
): Promise<VendorEarningDetailsResponse> => {
  const response =
    await api.get<VendorEarningDetailsResponse>(
      `${EARNING_ENDPOINT}/${encodeURIComponent(
        earningId
      )}`,

      {
        signal,
      }
    );

  return response.data;
};

// Retrieve structured API errors.

export const getVendorEarningApiError = (
  error: unknown
): VendorEarningApiError | null => {
  if (
    axios.isAxiosError<VendorEarningApiError>(
      error
    )
  ) {
    const data = error.response?.data;

    if (
      data &&
      data.success === false &&
      typeof data.message === "string"
    ) {
      return data;
    }
  }

  return null;
};

// Detect cancelled requests.

export const isEarningRequestCancelled = (
  error: unknown
): boolean => {
  return (
    axios.isCancel(error) ||

    (
      axios.isAxiosError(error) &&
      error.code === "ERR_CANCELED"
    )
  );
};

// Generate readable error messages.

export const getVendorEarningErrorMessage = (
  error: unknown,

  fallback =
    "Unable to retrieve earnings. Please try again."
): string => {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;

    if (status === 401) {
      return (
        "Your session has expired. " +
        "Please sign in again."
      );
    }

    if (status === 403) {
      return "Vendor access is required.";
    }

    if (status === 404) {
      return "Earnings record not found.";
    }

    const apiError =
      getVendorEarningApiError(error);

    if (apiError) {
      return apiError.message;
    }

    if (!error.response) {
      return (
        "Unable to connect to the server. " +
        "Please check your connection."
      );
    }
  }

  return fallback;
};