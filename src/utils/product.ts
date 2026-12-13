import type {
  ProductCategory,
  ProductApprovalStatus,
  ProductInventoryStatus,
  VendorProductFilters,
} from "@/types/product";

// Category display labels.
export const PRODUCT_CATEGORY_LABELS: Record<
  ProductCategory,
  string
> = {
  toothpaste: "Toothpaste",
  toothbrush: "Toothbrushes",
  "tongue-care": "Tongue Care",
  bundles: "Bundles",
};

// Approval status display labels.
export const PRODUCT_STATUS_LABELS: Record<
  ProductApprovalStatus,
  string
> = {
  draft: "Draft",
  pending_review: "Pending Review",
  approved: "Approved",
  rejected: "Rejected",
};

// Inventory display labels.
export const PRODUCT_INVENTORY_LABELS: Record<
  ProductInventoryStatus,
  string
> = {
  in_stock: "In Stock",
  low_stock: "Low Stock",
  out_of_stock: "Out of Stock",
};

export const DEFAULT_LOW_STOCK_THRESHOLD = 10;

// Default catalogue filters.
export const DEFAULT_PRODUCT_FILTERS: Required<
  VendorProductFilters
> = {
  page: 1,
  limit: 10,
  search: "",
  category: "all",
  status: "all",
  stock: "all",
  publication: "all",
  archived: "exclude",
  sort: "newest",
};

// Format product categories.
export const formatProductCategory = (
  category: ProductCategory
): string => {
  return PRODUCT_CATEGORY_LABELS[category] ?? category;
};

// Format product approval status.
export const formatProductStatus = (
  status: ProductApprovalStatus
): string => {
  return PRODUCT_STATUS_LABELS[status] ?? status;
};

// Format Indian Rupee amounts.
export const formatProductPrice = (
  value: number | null | undefined
): string => {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value)
  ) {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
};

// Format integer quantities.
export const formatProductQuantity = (
  quantity: number
): string => {
  if (!Number.isFinite(quantity)) {
    return "—";
  }

  return new Intl.NumberFormat("en-IN").format(
    quantity
  );
};

// Format dates using Indian Standard Time.
export const formatProductDate = (
  value?: string | Date | null,
  includeTime = false
): string => {
  if (!value) {
    return "—";
  }

  const date =
    value instanceof Date
      ? value
      : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  };

  if (includeTime) {
    options.hour = "2-digit";
    options.minute = "2-digit";
    options.hour12 = true;
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    options
  ).format(date);
};

// Determine inventory status.
export const getProductInventoryStatus = (
  stock: number,
  threshold = DEFAULT_LOW_STOCK_THRESHOLD
): ProductInventoryStatus => {
  if (stock <= 0) {
    return "out_of_stock";
  }

  if (stock <= threshold) {
    return "low_stock";
  }

  return "in_stock";
};

// Calculate the discount percentage.
export const getProductDiscountPercentage = (
  price: number,
  compareAtPrice?: number | null
): number => {
  if (
    !Number.isFinite(price) ||
    price < 0 ||
    typeof compareAtPrice !== "number" ||
    !Number.isFinite(compareAtPrice) ||
    compareAtPrice <= price ||
    compareAtPrice <= 0
  ) {
    return 0;
  }

  return Math.round(
    ((compareAtPrice - price) /
      compareAtPrice) *
      100
  );
};

// Check whether non-default catalogue filters
// are currently applied.
export const hasActiveProductFilters = (
  filters: VendorProductFilters
): boolean => {
  return Boolean(
    filters.search?.trim() ||
    (filters.category &&
      filters.category !== "all") ||
    (filters.status &&
      filters.status !== "all") ||
    (filters.stock &&
      filters.stock !== "all") ||
    (filters.publication &&
      filters.publication !== "all") ||
    (filters.archived &&
      filters.archived !== "exclude") ||
    (filters.sort &&
      filters.sort !== "newest")
  );
};