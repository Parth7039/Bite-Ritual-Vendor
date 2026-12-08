import { isAxiosError } from "axios";

import api from "@/lib/api";

import type {
  VendorProfileResponse,
  UpdateVendorProfilePayload,
  VendorMutationResponse,
  VendorApiError,
} from "@/types/vendor";

// Retrieve authenticated vendor profile.
export const getVendorProfile = async (
  signal?: AbortSignal
): Promise<VendorProfileResponse> => {
  const response =
    await api.get<VendorProfileResponse>(
      "/vendor/profile",
      { signal }
    );

  return response.data;
};

// Save business profile information.
export const updateVendorProfile = async (
  payload: UpdateVendorProfilePayload
): Promise<VendorMutationResponse> => {
  const response =
    await api.patch<VendorMutationResponse>(
      "/vendor/profile",
      payload
    );

  return response.data;
};

// Submit business application for review.
export const submitVendorOnboarding =
  async (): Promise<VendorMutationResponse> => {
    const response =
      await api.post<VendorMutationResponse>(
        "/vendor/onboarding/submit",
        {}
      );

    return response.data;
  };

// Extract structured backend validation errors.
export const getVendorApiError = (
  error: unknown
): VendorApiError | null => {
  if (isAxiosError<VendorApiError>(error)) {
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

// Return a readable error message.
export const getVendorErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string => {
  const apiError = getVendorApiError(error);

  if (apiError) {
    return apiError.message;
  }

  if (
    isAxiosError(error) &&
    !error.response
  ) {
    return "Unable to connect to the server. Please check your connection.";
  }

  return fallback;
};