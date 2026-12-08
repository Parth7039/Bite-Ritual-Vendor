export type VendorStatus =
  | "invited"
  | "pending_review"
  | "approved"
  | "rejected"
  | "suspended";

export interface VendorAddress {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface VendorUser {
  _id: string;
  name: string;
  email: string;
  role: "vendor";
  isActive: boolean;
  createdAt?: string;
}

export interface VendorProfile {
  _id: string;

  user: VendorUser | null;

  businessName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;

  businessAddress?: VendorAddress;

  status: VendorStatus;

  commissionRate: number | null;

  rejectionReason?: string;
  reviewedAt?: string | null;

  invitationAcceptedAt?: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface VendorOnboarding {
  hasAcceptedInvitation: boolean;
  hasBusinessAddress: boolean;
  isBusinessProfileComplete: boolean;
  isOnboardingSubmitted: boolean;
  isApproved: boolean;
}

export interface VendorPermissions {
  canEditProfile: boolean;
  canSubmitOnboarding: boolean;
  canSell: boolean;
}

export interface VendorProfileResponse {
  success: boolean;
  message: string;

  vendor: VendorProfile;

  onboarding: VendorOnboarding;

  permissions: VendorPermissions;
}

export interface UpdateVendorProfilePayload {
  businessName?: string;
  contactName?: string;
  contactPhone?: string;
  businessAddress?: VendorAddress;
}

// PATCH and POST responses contain an unpopulated
// user ObjectId rather than a populated user object.
export interface VendorMutationResponse {
  success: boolean;
  message: string;

  vendor: Omit<VendorProfile, "user"> & {
    user: string;
  };
}

export interface VendorApiError {
  success: false;
  message: string;

  errors?: Record<string, string[]>;

  formErrors?: string[];
}