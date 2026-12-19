export type VendorStatus =
  | "invited"
  | "pending_review"
  | "approved"
  | "rejected"
  | "suspended";

// Vendor business address.
export interface VendorAddress {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

// Associated vendor user account.
export interface VendorUser {
  _id: string;
  name: string;
  email: string;
  role: "vendor";
  isActive: boolean;
  createdAt?: string;
}

// Vendor business profile.
export interface VendorProfile {
  _id: string;

  user: VendorUser | null;

  businessName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;

  businessAddress?: VendorAddress;

  status: VendorStatus;

  // Marketplace commission.
  commissionRate: number | null;

  commissionUpdatedAt?: string | null;

  commissionUpdateReason?: string;

  // Original administrative review.
  rejectionReason?: string;

  reviewedAt?: string | null;

  // Latest suspension information.
  suspensionReason?: string;

  suspendedAt?: string | null;

  // Latest reactivation information.
  reactivationReason?: string;

  reactivatedAt?: string | null;

  // Invitation information.
  invitationAcceptedAt?: string | null;

  createdAt: string;
  updatedAt: string;
}

// Vendor onboarding progress.
export interface VendorOnboarding {
  hasAcceptedInvitation: boolean;

  hasBusinessAddress: boolean;

  isBusinessProfileComplete: boolean;

  isOnboardingSubmitted: boolean;

  isApproved: boolean;

  hasCompletedApproval: boolean;
}

// Vendor permissions.
export interface VendorPermissions {
  canEditProfile: boolean;

  canSubmitOnboarding: boolean;

  // Valid marketplace commission configured.
  hasConfiguredCommission: boolean;

  // Current selling eligibility.
  canSell: boolean;
  
}

// GET /api/vendor/profile response.
export interface VendorProfileResponse {
  success: boolean;

  message: string;

  vendor: VendorProfile;

  onboarding: VendorOnboarding;

  permissions: VendorPermissions;
}

// Business profile update request.
export interface UpdateVendorProfilePayload {
  businessName?: string;

  contactName?: string;

  contactPhone?: string;

  businessAddress?: VendorAddress;
}

// Business profile mutation response.
export interface VendorMutationResponse {
  success: boolean;

  message: string;

  vendor: Omit<VendorProfile, "user"> & {
    user: string;
  };
}

// Structured backend error response.
export interface VendorApiError {
  success: false;

  message: string;

  errors?: Record<string, string[]>;

  formErrors?: string[];
}