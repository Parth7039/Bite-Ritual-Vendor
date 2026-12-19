import axios from "axios";

import api from "@/lib/api";

import type {
  VendorProductFilters,
  VendorProductsResponse,
  VendorProductDetailsResponse,

  CreateVendorProductPayload,
  CreateVendorProductResponse,

  UpdateVendorProductPayload,
  UpdateVendorProductResponse,

  UpdateVendorProductStockPayload,
  UpdateVendorProductStockResponse,

  ArchiveVendorProductPayload,
  ArchiveVendorProductResponse,

    UploadVendorProductImageResponse,
  RemoveVendorProductImageResponse,

  ProductLifecyclePayload,
  ProductLifecycleResponse,

  VendorProductApiError,
} from "@/types/product";

// Base vendor product endpoint.
const PRODUCT_ENDPOINT = "/vendor/products";

// Maximum supported original image size.
export const MAX_PRODUCT_IMAGE_SIZE =
  5 * 1024 * 1024;

// Maximum product images.
export const MAX_PRODUCT_IMAGES = 5;

// Supported image MIME types.
export const SUPPORTED_PRODUCT_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

// Generate a product-specific endpoint.
const getProductEndpoint = (
  productId: string
): string => {
  return (
    `${PRODUCT_ENDPOINT}/` +
    encodeURIComponent(productId)
  );
};

// GET /api/vendor/products
// Retrieve the authenticated vendor's catalogue.
export const getVendorProducts = async (
  filters: VendorProductFilters = {},
  signal?: AbortSignal
): Promise<VendorProductsResponse> => {
  const response =
    await api.get<VendorProductsResponse>(
      PRODUCT_ENDPOINT,
      {
        params: filters,
        signal,
      }
    );

  return response.data;
};

// GET /api/vendor/products/:productId
// Retrieve individual product details.
export const getVendorProductById = async (
  productId: string,
  signal?: AbortSignal
): Promise<VendorProductDetailsResponse> => {
  const response =
    await api.get<VendorProductDetailsResponse>(
      getProductEndpoint(productId),
      {
        signal,
      }
    );

  return response.data;
};

// POST /api/vendor/products
// Create a new product draft.
export const createVendorProduct = async (
  payload: CreateVendorProductPayload
): Promise<CreateVendorProductResponse> => {
  const response =
    await api.post<CreateVendorProductResponse>(
      PRODUCT_ENDPOINT,
      payload
    );

  return response.data;
};

// PATCH /api/vendor/products/:productId
// Update product information.
export const updateVendorProduct = async (
  productId: string,
  payload: UpdateVendorProductPayload
): Promise<UpdateVendorProductResponse> => {
  const response =
    await api.patch<UpdateVendorProductResponse>(
      getProductEndpoint(productId),
      payload
    );

  return response.data;
};

// PATCH /api/vendor/products/:productId/stock
// Update available product inventory.
export const updateVendorProductStock = async (
  productId: string,
  payload: UpdateVendorProductStockPayload
): Promise<UpdateVendorProductStockResponse> => {
  const response =
    await api.patch<UpdateVendorProductStockResponse>(
      `${getProductEndpoint(productId)}/stock`,
      payload
    );

  return response.data;
};

// DELETE /api/vendor/products/:productId
// Archive an existing product.
export const archiveVendorProduct = async (
  productId: string,
  payload: ArchiveVendorProductPayload
): Promise<ArchiveVendorProductResponse> => {
  const response =
    await api.delete<ArchiveVendorProductResponse>(
      getProductEndpoint(productId),
      {
        data: payload,
      }
    );

  return response.data;
};

// POST /api/vendor/products/:productId/submit
// Submit a product for admin review.
export const submitVendorProduct = async (
  productId: string,
  payload: ProductLifecyclePayload
): Promise<ProductLifecycleResponse> => {
  const response =
    await api.post<ProductLifecycleResponse>(
      `${getProductEndpoint(productId)}/submit`,
      payload
    );

  return response.data;
};

// PATCH /api/vendor/products/:productId/publish
// Publish an approved vendor product.
export const publishVendorProduct = async (
  productId: string,
  payload: ProductLifecyclePayload
): Promise<ProductLifecycleResponse> => {
  const response =
    await api.patch<ProductLifecycleResponse>(
      `${getProductEndpoint(productId)}/publish`,
      payload
    );

  return response.data;
};

// PATCH /api/vendor/products/:productId/unpublish
// Unpublish a published vendor product.
export const unpublishVendorProduct = async (
  productId: string,
  payload: ProductLifecyclePayload
): Promise<ProductLifecycleResponse> => {
  const response =
    await api.patch<ProductLifecycleResponse>(
      `${getProductEndpoint(productId)}/unpublish`,
      payload
    );

  return response.data;
};

// Client-side image validation.
//
// The backend independently validates actual
// image content, dimensions and file size.
export const validateProductImage = (
  file: File
): string | null => {
  if (file.size === 0) {
    return "The selected image is empty.";
  }

  if (
    !SUPPORTED_PRODUCT_IMAGE_TYPES.includes(
      file.type
    )
  ) {
    return (
      "Only JPEG, PNG and WebP " +
      "images are supported."
    );
  }

  if (file.size > MAX_PRODUCT_IMAGE_SIZE) {
    return "Product images cannot exceed 5 MB.";
  }

  return null;
};

// Image upload options.
export interface ProductImageUploadOptions {
  signal?: AbortSignal;

  onProgress?: (percentage: number) => void;
}

// POST /api/vendor/products/:productId/images
// Upload a single product image.
export const uploadVendorProductImage = async (
  productId: string,
  file: File,
  options: ProductImageUploadOptions = {}
): Promise<UploadVendorProductImageResponse> => {
  const validationError =
    validateProductImage(file);

  if (validationError) {
    throw new Error(validationError);
  }

  const formData = new FormData();

  formData.append("image", file);

  const response =
    await api.post<UploadVendorProductImageResponse>(
      `${getProductEndpoint(productId)}/images`,

      formData,

      {
        // Override the JSON Content-Type configured
        // in our shared Axios client.
        headers: {
          "Content-Type": undefined,
        },

        signal: options.signal,

        timeout: 120_000,

        onUploadProgress: (event) => {
          if (
            !event.total ||
            !options.onProgress
          ) {
            return;
          }

          const percentage = Math.min(
            100,
            Math.round(
              (event.loaded / event.total) * 100
            )
          );

          options.onProgress(percentage);
        },
      }
    );

  return response.data;
};

// DELETE /api/vendor/products/:productId/images/:assetId
// Remove an existing product image.
export const removeVendorProductImage = async (
  productId: string,
  assetId: string
): Promise<RemoveVendorProductImageResponse> => {
  const response =
    await api.delete<RemoveVendorProductImageResponse>(
      `${getProductEndpoint(productId)}/images/` +
      encodeURIComponent(assetId)
    );

  return response.data;
};

// Retrieve structured backend error information.
export const getVendorProductApiError = (
  error: unknown
): VendorProductApiError | null => {
  if (
    axios.isAxiosError<VendorProductApiError>(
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

// Check if an API request was cancelled.
export const isProductRequestCancelled = (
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

// Detect outdated product version errors.
export const isProductVersionConflict = (
  error: unknown
): boolean => {
  const apiError =
    getVendorProductApiError(error);

  return (
    apiError?.code ===
      "PRODUCT_VERSION_CONFLICT" ||

    apiError?.code ===
      "PRODUCT_IMAGE_UPDATE_CONFLICT"
  );
};

// Generate human-readable error messages.
export const getVendorProductErrorMessage = (
  error: unknown,

  fallback =
    "Unable to complete the product operation. Please try again."
): string => {
  const apiError =
    getVendorProductApiError(error);

  if (apiError) {
    return apiError.message;
  }

  if (axios.isAxiosError(error)) {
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
        "to perform this operation."
      );
    }

    if (status === 404) {
      return "Product not found.";
    }

    if (status === 409) {
      return (
        "The operation conflicts with the " +
        "current product state. Please refresh."
      );
    }

    if (status === 413) {
      return "The selected image is too large.";
    }

    if (status === 415) {
      return "Unsupported image format.";
    }

    if (
      error.code === "ECONNABORTED" ||
      error.code === "ETIMEDOUT"
    ) {
      return (
        "The request timed out. Refresh " +
        "the product before trying again."
      );
    }

    if (!error.response) {
      return (
        "Unable to connect to the server. " +
        "Please check your connection."
      );
    }
  }

  if (
    error instanceof Error &&
    error.message
  ) {
    return error.message;
  }

  return fallback;
};

// Retrieve backend field validation errors.
export const getVendorProductFieldErrors = (
  error: unknown
): Record<string, string> => {
  const apiError =
    getVendorProductApiError(error);

  const fieldErrors: Record<string, string> = {};

  if (!apiError?.errors) {
    return fieldErrors;
  }

  for (const [field, messages] of Object.entries(
    apiError.errors
  )) {
    if (
      Array.isArray(messages) &&
      messages.length > 0
    ) {
      fieldErrors[field] = messages[0];
    }
  }

  return fieldErrors;
};