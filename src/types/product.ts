// Supported product categories.
export type ProductCategory =
  | "toothpaste"
  | "toothbrush"
  | "tongue-care"
  | "bundles";

export type ProductOwnershipType =
  | "platform"
  | "vendor";

export type ProductApprovalStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "rejected";

// Inventory status.
export type ProductInventoryStatus =
  | "in_stock"
  | "low_stock"
  | "out_of_stock";

// Product sorting options.
export type ProductSort =
  | "newest"
  | "oldest"
  | "name_asc"
  | "name_desc"
  | "price_low"
  | "price_high"
  | "stock_low"
  | "stock_high"
  | "recently_updated";

// Cloudinary image metadata.
export interface ProductImageAsset {
  assetId: string;
  publicId: string;
  secureUrl: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
  uploadedAt: string;
}

// Product information returned in catalogue listings.
export interface VendorProduct {
  _id: string;

  ownershipType: "vendor";
  vendor: string;

  name: string;
  slug: string;
  sku: string;
  category: ProductCategory;

  images: string[];

  price: number;
  compareAtPrice?: number | null;
  stock: number;

  approvalStatus: ProductApprovalStatus;

  isActive: boolean;
  isFeatured: boolean;
  isAdminRestricted: boolean;
  isArchived: boolean;

  createdAt: string;
  updatedAt: string;

  __v: number;
}

// Complete individual product information.
export interface VendorProductDetails
  extends VendorProduct {
  description: string;

  imageAssets?: ProductImageAsset[];

  submittedAt?: string | null;
  reviewedAt?: string | null;
  rejectionReason?: string | null;

  publishedAt?: string | null;

  restrictionReason?: string | null;
  restrictedAt?: string | null;

  archivedAt?: string | null;
}

// Product listing filters.
export interface VendorProductFilters {
  page?: number;
  limit?: number;
  search?: string;

  category?: ProductCategory | "all";

  status?: ProductApprovalStatus | "all";

  stock?: ProductInventoryStatus | "all";

  publication?:
    | "all"
    | "published"
    | "unpublished";

  archived?:
    | "exclude"
    | "include"
    | "only";

  sort?: ProductSort;
}

// Pagination information.
export interface ProductPagination {
  currentPage: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// Vendor catalogue statistics.
export interface VendorProductStatistics {
  total: number;
  draft: number;
  pendingReview: number;
  approved: number;
  rejected: number;
  published: number;
  lowStock: number;
  outOfStock: number;
  archived: number;
  restricted: number;
}

// Catalogue-level permissions.
export interface VendorProductListPermissions {
  canSell: boolean;
  canCreateProduct: boolean;
}

// Individual product permissions.
// Individual product permissions.
export interface VendorProductPermissions {
  canSell: boolean;

  canEditProduct: boolean;
  canUpdateStock: boolean;
  canArchiveProduct: boolean;
  canReturnToDraft: boolean;

  canManageImages: boolean;
  canUploadImage: boolean;
  canRemoveImage: boolean;

  canSubmitForReview: boolean;
  canPublish: boolean;
  canUnpublish: boolean;
}

// Product lifecycle information.
export interface VendorProductLifecycle {
  isEditableStatus: boolean;
  isPendingReview: boolean;
  isApproved: boolean;
  isArchived: boolean;
  isRestricted: boolean;
  isPublished: boolean;
}

// Inventory information.
export interface ProductInventoryInformation {
  status: ProductInventoryStatus;
  lowStockThreshold: number;
}

// Image gallery information.
export interface ProductImageInformation {
  totalImages: number;
  maximumImages: number;
  remainingSlots: number;
}

// GET /vendor/products response.
export interface VendorProductsResponse {
  success: true;
  message: string;

  products: VendorProduct[];

  pagination: ProductPagination;

  statistics: VendorProductStatistics;

  permissions: VendorProductListPermissions;

  filters: Required<
    Omit<VendorProductFilters, "page" | "limit">
  >;

  configuration: {
    lowStockThreshold: number;
  };
}

// Individual product readiness issue.
export interface ProductReadinessIssue {
  field: string;
  message: string;
}

// Product readiness for administrative review.
export interface ProductReadiness {
  isReady: boolean;
  issues: ProductReadinessIssue[];
}

// GET /vendor/products/:productId response.
// GET /vendor/products/:productId response.
export interface VendorProductDetailsResponse {
  success: true;
  message: string;

  product: VendorProductDetails & {
    imageAssets: ProductImageAsset[];
  };

  inventory: ProductInventoryInformation;

  imageInformation: ProductImageInformation;

  readiness: ProductReadiness;

  publication: ProductPublication;

  permissions: VendorProductPermissions;

  lifecycle: VendorProductLifecycle;
}

// Product creation request.
export interface CreateVendorProductPayload {
  name: string;
  sku: string;
  description: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  stock?: number;
}

// Product editing request.
export interface UpdateVendorProductPayload {
  version: number;

  name?: string;
  sku?: string;
  description?: string;
  category?: ProductCategory;

  price?: number;
  compareAtPrice?: number | null;

  returnToDraft?: true;
}

// Inventory update request.
export interface UpdateVendorProductStockPayload {
  version: number;
  stock: number;
}

// Product archive request.
export interface ArchiveVendorProductPayload {
  version: number;
}

// Generic product mutation response.
export interface VendorProductMutationResponse {
  success: true;
  message: string;
  product: VendorProductDetails;
}

// Product creation response.
export type CreateVendorProductResponse =
  VendorProductMutationResponse;

// Product update response.
export interface UpdateVendorProductResponse
  extends VendorProductMutationResponse {
  requiresReapproval: boolean;
}

// Inventory update response.
export interface UpdateVendorProductStockResponse
  extends VendorProductMutationResponse {
  previousStock: number;
  currentStock: number;
}

// Archive response.
export type ArchiveVendorProductResponse =
  VendorProductMutationResponse;

// Image upload response.
export interface UploadVendorProductImageResponse
  extends VendorProductMutationResponse {
  image: ProductImageAsset;
}

// Image removal response.
export interface RemoveVendorProductImageResponse
  extends VendorProductMutationResponse {
  removedAssetId: string;

  cloudinaryDeleted: boolean;

  cleanupPending: boolean;
}

// Selling eligibility restriction.
export interface ProductEligibilityRestriction {
  code: string;
  message: string;
}

// Backend error response.
export interface VendorProductApiError {
  success: false;

  message: string;

  code?: string;

  errors?: Record<
    string,
    string[] | undefined
  >;

  formErrors?: string[];

  restrictions?: ProductEligibilityRestriction[];
}
export type ProductPublicationRestriction = {
  code: string;
  message: string;
};

export type ProductPublicationChecks = {
  hasValidOwnership: boolean;
  isVendorEligible: boolean;
  isApproved: boolean;
  isNotArchived: boolean;
  isNotRestricted: boolean;
  isUnpublished: boolean;
  isContentReady: boolean;
};

export type ProductPublication = {
  canPublish: boolean;
  canUnpublish: boolean;
  isPublished: boolean;

  checks: ProductPublicationChecks;

  restrictions: ProductPublicationRestriction[];
};

export type ProductLifecyclePayload = {
  version: number;
};

export type ProductLifecycleResponse = {
  success: boolean;
  message: string;
  publication?: ProductPublication;
};