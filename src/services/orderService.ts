import axios from "axios";

import api from "@/lib/api";

import type {
  VendorOrderFilters,
  VendorOrdersResponse,
  VendorOrderApiError,
  VendorOrderDetailsResponse,
  UpdateVendorOrderStatusPayload,
  UpdateVendorOrderStatusResponse,
  CancelVendorOrderPayload,
  CancelVendorOrderResponse,
} from "@/types/order";

const ORDER_ENDPOINT = "/vendor/orders";

// GET /api/vendor/orders
export const getVendorOrders = async (
  filters: VendorOrderFilters = {},

  signal?: AbortSignal
): Promise<VendorOrdersResponse> => {
  const response =
    await api.get<VendorOrdersResponse>(
      ORDER_ENDPOINT,
      {
        params: filters,

        signal,
      }
    );

  return response.data;
};

// Detect cancelled requests.
export const isOrderRequestCancelled = (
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

// Retrieve human-readable error messages.
export const getVendorOrderErrorMessage = (
  error: unknown,

  fallback =
    "Unable to retrieve vendor orders. Please try again."
): string => {
  if (
    axios.isAxiosError<VendorOrderApiError>(
      error
    )
  ) {
    const status = error.response?.status;

    if (status === 401) {
      return (
        "Your session has expired. " +
        "Please sign in again."
      );
    }

    if (status === 403) {
      return (
        "You do not have permission " +
        "to access these orders."
      );
    }

    const data = error.response?.data;

    if (
      data &&
      typeof data.message === "string"
    ) {
      return data.message;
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

// GET /api/vendor/orders/:fulfillmentId
// Retrieve an individual vendor fulfillment.

export const getVendorOrderById = async (
  fulfillmentId: string,
  signal?: AbortSignal
): Promise<VendorOrderDetailsResponse> => {
  const response =
    await api.get<VendorOrderDetailsResponse>(
      `${ORDER_ENDPOINT}/${encodeURIComponent(
        fulfillmentId
      )}`,
      {
        signal,
      }
    );

  return response.data;
};

// PATCH /api/vendor/orders/:fulfillmentId/status

export const updateVendorOrderStatus = async (
  fulfillmentId: string,
  payload: UpdateVendorOrderStatusPayload
): Promise<UpdateVendorOrderStatusResponse> => {
  const response =
    await api.patch<UpdateVendorOrderStatusResponse>(
      `${ORDER_ENDPOINT}/${encodeURIComponent(
        fulfillmentId
      )}/status`,

      payload
    );

  return response.data;
};

// PATCH /api/vendor/orders/:fulfillmentId/cancel

export const cancelVendorOrder = async (
  fulfillmentId: string,

  payload: CancelVendorOrderPayload
): Promise<CancelVendorOrderResponse> => {
  const response =
    await api.patch<CancelVendorOrderResponse>(
      `${ORDER_ENDPOINT}/${encodeURIComponent(
        fulfillmentId
      )}/cancel`,

      payload
    );

  return response.data;
};