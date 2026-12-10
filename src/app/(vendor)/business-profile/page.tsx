"use client";

import { useEffect, useState } from "react";
import type {
  FormEvent,
  ReactNode,
} from "react";

import {
  Store,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Circle,
  Clock3,
  AlertCircle,
  AlertTriangle,
  Save,
  Send,
  RefreshCw,
  LoaderCircle,
  LockKeyhole,
  X,
} from "lucide-react";

import {
  getVendorProfile,
  updateVendorProfile,
  submitVendorOnboarding,
  getVendorApiError,
  getVendorErrorMessage,
} from "@/services/vendorService";

import type {
  VendorProfile,
  VendorProfileResponse,
  VendorStatus,
  UpdateVendorProfilePayload,
} from "@/types/vendor";

// Business profile form fields.
type ProfileForm = {
  businessName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;

  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

type FormErrors = Partial<
  Record<keyof ProfileForm, string>
>;

const emptyForm: ProfileForm = {
  businessName: "",
  contactName: "",
  contactEmail: "",
  contactPhone: "",

  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

// Status labels and descriptions.
const statusConfig: Record<
  VendorStatus,
  {
    label: string;
    title: string;
    description: string;
    className: string;
  }
> = {
  invited: {
    label: "Invited",
    title: "Business onboarding required",
    description:
      "Complete your business information and submit your application for administrative review.",
    className:
      "border-amber-200 bg-amber-50 text-amber-800",
  },

  pending_review: {
    label: "Pending review",
    title: "Your application is under review",
    description:
      "Your business information has been submitted successfully. The administrator will review your application.",
    className:
      "border-blue-200 bg-blue-50 text-blue-800",
  },

  approved: {
    label: "Approved",
    title: "Your business has been approved",
    description:
      "Your business profile has passed administrative review.",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-800",
  },

  rejected: {
    label: "Rejected",
    title: "Your application was rejected",
    description:
      "Review the rejection reason and contact the marketplace administrator for assistance.",
    className:
      "border-red-200 bg-red-50 text-red-800",
  },

  suspended: {
    label: "Suspended",
    title: "Your selling privileges are suspended",
    description:
      "Your account remains accessible, but new selling activity is restricted. Contact the marketplace administrator for assistance.",
    className:
      "border-red-200 bg-red-50 text-red-800",
  },
};

// Format administrative action timestamps in IST.
const formatActionDate = (value?: string | null) => {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return date.toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true,
    timeZone: "Asia/Kolkata",
  });
};

// Convert backend profile into editable form data.
const createForm = (
  vendor: VendorProfile
): ProfileForm => ({
  businessName: vendor.businessName || "",
  contactName: vendor.contactName || "",
  contactEmail: vendor.contactEmail || "",
  contactPhone: vendor.contactPhone || "",

  addressLine1:
    vendor.businessAddress?.addressLine1 || "",

  addressLine2:
    vendor.businessAddress?.addressLine2 || "",

  city:
    vendor.businessAddress?.city || "",

  state:
    vendor.businessAddress?.state || "",

  postalCode:
    vendor.businessAddress?.postalCode || "",

  country:
    vendor.businessAddress?.country || "India",
});

// Trim form fields before comparison and submission.
const normalizeForm = (
  form: ProfileForm
): ProfileForm => ({
  businessName: form.businessName.trim(),
  contactName: form.contactName.trim(),
  contactEmail: form.contactEmail.trim(),
  contactPhone: form.contactPhone.trim(),

  addressLine1: form.addressLine1.trim(),
  addressLine2: form.addressLine2.trim(),
  city: form.city.trim(),
  state: form.state.trim(),
  postalCode: form.postalCode.trim(),
  country: form.country.trim(),
});

// Validate business information.
const validateForm = (
  form: ProfileForm
): FormErrors => {
  const errors: FormErrors = {};

  if (
    form.businessName.length < 2 ||
    form.businessName.length > 150
  ) {
    errors.businessName =
      "Business name must contain 2–150 characters.";
  }

  if (
    form.contactName.length < 2 ||
    form.contactName.length > 80
  ) {
    errors.contactName =
      "Contact name must contain 2–80 characters.";
  }

  const phoneDigits =
    form.contactPhone.replace(/\D/g, "");

  if (
    !/^\+?[\d\s()-]+$/.test(
      form.contactPhone
    ) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15 ||
    form.contactPhone.length > 20
  ) {
    errors.contactPhone =
      "Enter a valid contact phone number.";
  }

  if (
    form.addressLine1.length < 5 ||
    form.addressLine1.length > 200
  ) {
    errors.addressLine1 =
      "Address must contain 5–200 characters.";
  }

  if (form.addressLine2.length > 200) {
    errors.addressLine2 =
      "Address line 2 cannot exceed 200 characters.";
  }

  if (
    form.city.length < 2 ||
    form.city.length > 100
  ) {
    errors.city = "Enter a valid city.";
  }

  if (
    form.state.length < 2 ||
    form.state.length > 100
  ) {
    errors.state = "Enter a valid state.";
  }

  if (
    form.postalCode.length < 3 ||
    form.postalCode.length > 12 ||
    !/^[A-Za-z0-9 -]+$/.test(
      form.postalCode
    )
  ) {
    errors.postalCode =
      "Enter a valid postal code.";
  }

  if (
    form.country.length < 2 ||
    form.country.length > 100
  ) {
    errors.country = "Enter a valid country.";
  }

  return errors;
};

// Reusable input component.
function FormField({
  name,
  label,
  value,
  onChange,
  error,
  required = false,
  readOnly = false,
  disabled = false,
  placeholder,
  maxLength,
  type = "text",
}: {
  name: keyof ProfileForm;
  label: string;
  value: string;
  onChange: (
    name: keyof ProfileForm,
    value: string
  ) => void;
  error?: string;
  required?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
  type?: string;
}) {
  return (
    <div>

      <label
        htmlFor={name}
        className="mb-2 flex items-center gap-1.5 text-sm font-medium text-[#292D29]"
      >
        {label}

        {required && !readOnly && (
          <span className="text-red-500">*</span>
        )}

        {readOnly && (
          <LockKeyhole
            size={13}
            className="text-gray-400"
          />
        )}

      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={(event) =>
          onChange(name, event.target.value)
        }
        required={required && !readOnly}
        readOnly={readOnly}
        disabled={disabled}
        placeholder={placeholder}
        maxLength={maxLength}
        aria-invalid={!!error}
        aria-describedby={
          error ? `${name}-error` : undefined
        }
        className={`w-full rounded-xl border px-4 py-3 text-sm text-[#292D29] outline-none transition focus:border-[#164E41] focus:ring-2 focus:ring-[#164E41]/10 disabled:opacity-60 ${
          readOnly
            ? "bg-gray-50 text-gray-500"
            : "bg-white"
        } ${
          error
            ? "border-red-300"
            : "border-[#E7E5DC]"
        }`}
      />

      {error && (
        <p
          id={`${name}-error`}
          className="mt-2 text-xs text-red-600"
        >
          {error}
        </p>
      )}

    </div>
  );
}

// Reusable content card.
function ProfileCard({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description?: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm sm:p-6">

      <div className="mb-6 flex items-start gap-3">

        <div className="rounded-xl bg-[#D9E5D5]/70 p-3 text-[#164E41]">
          {icon}
        </div>

        <div>
          <h2 className="text-lg font-semibold text-[#292D29]">
            {title}
          </h2>

          {description && (
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              {description}
            </p>
          )}
        </div>

      </div>

      {children}

    </section>
  );
}

export default function BusinessProfilePage() {
  // Backend data.
  const [profile, setProfile] =
    useState<VendorProfileResponse | null>(
      null
    );

  // Form data.
  const [form, setForm] =
    useState<ProfileForm>({ ...emptyForm });

  const [savedForm, setSavedForm] =
    useState<ProfileForm>({ ...emptyForm });

  const [errors, setErrors] =
    useState<FormErrors>({});

  // Request state.
  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [loadError, setLoadError] =
    useState("");

  const [actionError, setActionError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [showConfirmation, setShowConfirmation] =
    useState(false);

  // Detect unsaved changes.
  const hasUnsavedChanges =
    JSON.stringify(normalizeForm(form)) !==
    JSON.stringify(normalizeForm(savedForm));

  const busy = saving || submitting;

  // Load vendor business profile.
  useEffect(() => {
    const controller =
      new AbortController();

    let active = true;

    const loadProfile = async () => {
      setLoading(true);
      setLoadError("");

      try {
        const response =
          await getVendorProfile(
            controller.signal
          );

        if (!active) return;

        const initialForm =
          createForm(response.vendor);

        setProfile(response);
        setForm(initialForm);
        setSavedForm(initialForm);
        setErrors({});

      } catch (error: unknown) {
        if (
          !active ||
          controller.signal.aborted
        ) {
          return;
        }

        setProfile(null);

        setLoadError(
          getVendorErrorMessage(
            error,
            "Unable to load business profile."
          )
        );

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      active = false;
      controller.abort();
    };
  }, [refreshKey]);

  // Warn when refreshing or closing the tab
  // while unsaved changes exist.
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleBeforeUnload = (
      event: BeforeUnloadEvent
    ) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener(
      "beforeunload",
      handleBeforeUnload
    );

    return () => {
      window.removeEventListener(
        "beforeunload",
        handleBeforeUnload
      );
    };
  }, [hasUnsavedChanges]);

  // Update one form field.
  const updateField = (
    name: keyof ProfileForm,
    value: string
  ) => {
    if (
      !profile?.permissions.canEditProfile ||
      name === "contactEmail" ||
      busy
    ) {
      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));

    setActionError("");
    setSuccessMessage("");
    setShowConfirmation(false);
  };

  // Refresh the current profile.
  const refreshProfile = () => {
    if (busy) return;

    if (
      hasUnsavedChanges &&
      !window.confirm(
        "You have unsaved changes. Discard them and refresh?"
      )
    ) {
      return;
    }

    setActionError("");
    setSuccessMessage("");
    setShowConfirmation(false);

    setRefreshKey(
      (previous) => previous + 1
    );
  };

  // Synchronize with latest backend state.
  const synchronizeProfile = async () => {
    const response =
      await getVendorProfile();

    const latestForm =
      createForm(response.vendor);

    setProfile(response);
    setForm(latestForm);
    setSavedForm(latestForm);
    setErrors({});
  };

  // Save business profile.
  const handleSave = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      !profile?.permissions.canEditProfile ||
      busy
    ) {
      return;
    }

    setActionError("");
    setSuccessMessage("");

    const normalizedForm =
      normalizeForm(form);

    const validationErrors =
      validateForm(normalizedForm);

    setErrors(validationErrors);

    if (
      Object.keys(validationErrors).length > 0
    ) {
      setActionError(
        "Please correct the highlighted fields."
      );
      return;
    }

    const payload: UpdateVendorProfilePayload = {
      businessName:
        normalizedForm.businessName,

      contactName:
        normalizedForm.contactName,

      contactPhone:
        normalizedForm.contactPhone,

      businessAddress: {
        addressLine1:
          normalizedForm.addressLine1,

        addressLine2:
          normalizedForm.addressLine2,

        city:
          normalizedForm.city,

        state:
          normalizedForm.state,

        postalCode:
          normalizedForm.postalCode,

        country:
          normalizedForm.country,
      },
    };

    let updateSucceeded = false;

    try {
      setSaving(true);

      const response =
        await updateVendorProfile(payload);

      updateSucceeded = true;

      // Record the successfully saved form.
      setForm(normalizedForm);
      setSavedForm(normalizedForm);

      // Fetch updated onboarding permissions.
      await synchronizeProfile();

      setSuccessMessage(response.message);

    } catch (error: unknown) {
      if (updateSucceeded) {
        // The update succeeded but the subsequent
        // GET request failed. Do not retry the update.
        setProfile((previous) =>
          previous
            ? {
                ...previous,
                permissions: {
                  ...previous.permissions,
                  canEditProfile: false,
                  canSubmitOnboarding: false,
                },
              }
            : previous
        );

        setActionError(
          "Your profile was saved, but the latest status could not be retrieved. Refresh the page before continuing."
        );

        return;
      }

      const apiError =
        getVendorApiError(error);

      if (apiError?.errors) {
        const backendErrors: FormErrors = {};

        const fields: Array<
          keyof ProfileForm
        > = [
          "businessName",
          "contactName",
          "contactPhone",
        ];

        for (const field of fields) {
          const message =
            apiError.errors[field]?.[0];

          if (message) {
            backendErrors[field] = message;
          }
        }

        setErrors(backendErrors);
      }

      const details = [
        ...(apiError?.errors?.businessAddress || []),
        ...(apiError?.formErrors || []),
      ];

      const message =
        getVendorErrorMessage(
          error,
          "Unable to save business information."
        );

      setActionError(
        [message, ...details].join(" ")
      );

    } finally {
      setSaving(false);
    }
  };

  // Submit the saved application.
  const handleSubmitApplication =
    async () => {
      if (
        !profile?.permissions.canSubmitOnboarding ||
        hasUnsavedChanges ||
        busy
      ) {
        return;
      }

      setActionError("");
      setSuccessMessage("");

      let submissionSucceeded = false;

      try {
        setSubmitting(true);

        const response =
          await submitVendorOnboarding();

        submissionSucceeded = true;

        setShowConfirmation(false);

        // Lock editing immediately after submission.
        setProfile((previous) =>
          previous
            ? {
                ...previous,

                vendor: {
                  ...previous.vendor,
                  status: response.vendor.status,
                  updatedAt:
                    response.vendor.updatedAt,
                },

                onboarding: {
                  ...previous.onboarding,
                  isOnboardingSubmitted: true,
                },

                permissions: {
                  canEditProfile: false,
                  canSubmitOnboarding: false,
                  hasConfiguredCommission: previous.permissions.hasConfiguredCommission,
                  canSell: false,
                },
              }
            : previous
        );

        // Retrieve authoritative backend state.
        await synchronizeProfile();

        setSuccessMessage(response.message);

      } catch (error: unknown) {
        if (submissionSucceeded) {
          setActionError(
            "Your application was submitted, but the latest profile could not be retrieved. Refresh the page to view your application status."
          );
        } else {
          setActionError(
            getVendorErrorMessage(
              error,
              "Unable to submit your application. Refresh your profile before retrying."
            )
          );
        }

        setShowConfirmation(false);

      } finally {
        setSubmitting(false);
      }
    };

  // Discard unsaved local edits.
  const discardChanges = () => {
    if (busy) return;

    setForm({ ...savedForm });
    setErrors({});
    setActionError("");
    setSuccessMessage("");
    setShowConfirmation(false);
  };

  // Loading state.
  if (loading) {
    return (
      <div className="animate-pulse space-y-6">

        <div className="h-8 w-64 rounded-lg bg-gray-200" />

        <div className="h-20 rounded-2xl bg-[#D9E5D5]" />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">

          {Array.from({ length: 2 }).map(
            (_, index) => (
              <div
                key={index}
                className="space-y-5 rounded-2xl border border-[#E7E5DC] bg-white p-6"
              >

                <div className="h-5 w-40 rounded bg-gray-200" />

                {Array.from({ length: 5 }).map(
                  (_, field) => (
                    <div
                      key={field}
                      className="space-y-2"
                    >
                      <div className="h-3 w-28 rounded bg-gray-200" />
                      <div className="h-11 rounded-xl bg-gray-100" />
                    </div>
                  )
                )}

              </div>
            )
          )}

        </div>

      </div>
    );
  }

  // Profile retrieval error.
  if (loadError || !profile) {
    return (
      <section
        role="alert"
        className="flex flex-col items-center rounded-2xl border border-[#E7E5DC] bg-white px-6 py-16 text-center"
      >

        <div className="rounded-2xl bg-red-50 p-4 text-red-600">
          <AlertCircle size={32} />
        </div>

        <h2 className="mt-5 text-xl font-semibold text-[#292D29]">
          Unable to load business profile
        </h2>

        <p className="mt-3 max-w-md text-sm text-gray-500">
          {loadError ||
            "Business information is unavailable."}
        </p>

        <button
          type="button"
          onClick={refreshProfile}
          className="mt-6 flex items-center gap-2 rounded-xl bg-[#164E41] px-5 py-3 text-sm font-medium text-white"
        >
          <RefreshCw size={17} />
          Try again
        </button>

      </section>
    );
  }

  const {
    vendor,
    onboarding,
    permissions,
  } = profile;

  const currentStatus =
    statusConfig[vendor.status];

  // Use backend-confirmed commission eligibility, including a valid 0% rate.
  const commissionRate = permissions.hasConfiguredCommission === true &&
    typeof vendor.commissionRate === "number" &&
    Number.isFinite(vendor.commissionRate) &&
    vendor.commissionRate >= 0 && vendor.commissionRate <= 100
      ? vendor.commissionRate : null;
  const awaitingCommission = vendor.status === "approved" &&
    permissions.hasConfiguredCommission === false && !permissions.canSell;

  const readOnly =
    !permissions.canEditProfile;

  const canSubmit =
    permissions.canSubmitOnboarding &&
    !hasUnsavedChanges &&
    !busy;

  const fieldProps = {
    onChange: updateField,
    readOnly,
    disabled: busy,
  };

  // Calculate onboarding progress using
  // backend-confirmed information.
  // Show restoration only for the current approved lifecycle.
  const hasReactivationRecord =
    vendor.status === "approved" &&
    Boolean(vendor.reactivatedAt) &&
    (!vendor.suspendedAt ||
      new Date(vendor.reactivatedAt!).getTime() >=
        new Date(vendor.suspendedAt).getTime());

  const progressSteps = [
    {
      title: "Vendor account created",
      completed: true,
    },
    {
      title: "Invitation accepted",
      completed:
        onboarding.hasAcceptedInvitation,
    },
    {
      title: "Business profile completed",
      completed:
        onboarding.isBusinessProfileComplete,
    },
    {
      title: "Application submitted",
      completed:
        onboarding.isOnboardingSubmitted,
    },
    {
      title: "Administrative approval completed",
      completed:
        onboarding.hasCompletedApproval,
    },
  ];

  const progress = Math.round(
    (
      progressSteps.filter(
        (step) => step.completed
      ).length /
      progressSteps.length
    ) * 100
  );

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#292D29] sm:text-3xl">
            Business profile
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Manage your business information and
            marketplace onboarding.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshProfile}
          disabled={busy}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#E7E5DC] bg-white px-4 py-3 text-sm font-medium text-[#164E41] hover:border-[#164E41] disabled:opacity-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </section>

      {/* Business status banner */}
      <section
        className={`flex items-start gap-3 rounded-2xl border p-5 ${currentStatus.className}`}
      >

        {vendor.status === "approved" ? (
          <CheckCircle2
            size={24}
            className="shrink-0"
          />
        ) : vendor.status === "pending_review" ? (
          <Clock3
            size={24}
            className="shrink-0"
          />
        ) : (
          <AlertTriangle
            size={24}
            className="shrink-0"
          />
        )}

        <div>
          <h3 className="font-semibold">
            {awaitingCommission ? "Awaiting commission configuration" : currentStatus.title}
          </h3>

          <p className="mt-2 text-sm leading-relaxed">
            {awaitingCommission
              ? "Your business is approved. The administrator must configure a valid commission rate before selling is enabled. Other eligibility requirements still apply."
              : currentStatus.description}
          </p>

          {!onboarding.hasAcceptedInvitation && (
            <p className="mt-2 text-sm font-medium">
              You must accept your invitation
              before editing your profile.
            </p>
          )}

          {vendor.status === "rejected" &&
            vendor.rejectionReason && (
              <div className="mt-4 rounded-xl bg-white/60 p-4">

                <p className="text-xs font-semibold">
                  Rejection reason
                </p>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                  {vendor.rejectionReason}
                </p>

              </div>
            )}

          {vendor.status === "suspended" && (
            <div className="mt-4 rounded-xl bg-white/60 p-4">
              <p className="text-xs font-semibold">Suspension reason</p>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                {vendor.suspensionReason || "No suspension reason is available. Contact the marketplace administrator."}
              </p>
              <p className="mt-3 text-xs">Suspended at (IST): {formatActionDate(vendor.suspendedAt)}</p>
            </div>
          )}

          {hasReactivationRecord && (
            <div className="mt-4 rounded-xl border border-[#E7E5DC] bg-white/60 p-4">
              <p className="text-sm font-semibold">
                {permissions.canSell ? "Your selling privileges have been restored" : "Your business has been reactivated"}
              </p>
              <p className="mt-3 text-xs font-semibold">Reactivation reason</p>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm">
                {vendor.reactivationReason || "No reactivation reason is available."}
              </p>
              <p className="mt-3 text-xs">Reactivated at (IST): {formatActionDate(vendor.reactivatedAt)}</p>
              {!permissions.canSell && (
                <p className="mt-2 text-xs">Selling access remains restricted until all eligibility requirements are met.</p>
              )}
            </div>
          )}


        </div>
      </section>

      {/* Read-only marketplace commission */}
      <section className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm sm:p-6">
        <h3 className="text-lg font-semibold text-[#292D29]">Marketplace commission</h3>
        <p className="mt-1 text-xs text-gray-500">Your rate is configured by the marketplace administrator.</p>
        <div className="mt-4 rounded-xl bg-[#F7F4EC] p-4">
          <p className="text-xs text-gray-500">Current commission rate</p>
          <p className="mt-1 text-2xl font-semibold text-[#164E41]">
            {commissionRate === null ? "Not configured" : `${commissionRate}%`}
          </p>
        </div>
        {commissionRate !== null ? (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#E7E5DC] p-3">
                <p className="text-xs text-gray-500">Marketplace share</p>
                <p className="mt-1 text-lg font-semibold text-[#164E41]">{commissionRate}%</p>
              </div>
              <div className="rounded-xl border border-[#E7E5DC] p-3">
                <p className="text-xs text-gray-500">Vendor share</p>
                <p className="mt-1 text-lg font-semibold text-[#292D29]">{Math.round((100 - commissionRate) * 100) / 100}%</p>
              </div>
            </div>
            <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-[#D9E5D5]" aria-hidden="true">
              <div className="bg-[#164E41]" style={{ width: `${commissionRate}%` }} />
            </div>
            <div className="mt-4 space-y-2 text-sm text-[#292D29]">
              <p className="text-xs font-medium text-gray-500">Example ₹1,000 commissionable sale</p>
              <p className="flex justify-between gap-3"><span>Marketplace commission</span><strong>₹{(commissionRate * 10).toFixed(2)}</strong></p>
              <p className="flex justify-between gap-3"><span>Vendor proceeds</span><strong>₹{(1000 - commissionRate * 10).toFixed(2)}</strong></p>
              <p className="text-xs leading-relaxed text-gray-500">Illustrative only; excludes taxes, shipping, discounts, payment fees, refunds and settlement adjustments.</p>
            </div>
          </>
        ) : (
          <p className="mt-4 text-sm text-amber-800">A valid commission rate is required before selling. Contact the marketplace administrator for configuration.</p>
        )}
        {(vendor.commissionUpdatedAt || vendor.commissionUpdateReason) && (
          <div className="mt-5 border-t border-[#E7E5DC] pt-4">
            <p className="text-sm font-medium text-[#292D29]">Latest commission update</p>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-600">{vendor.commissionUpdateReason || "No update reason available."}</p>
            <p className="mt-2 text-xs text-gray-500">Updated at (IST): {formatActionDate(vendor.commissionUpdatedAt)}</p>
          </div>
        )}
      </section>

      {/* Success message */}
      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >

          <CheckCircle2
            size={20}
            className="shrink-0"
          />

          <p className="flex-1">
            {successMessage}
          </p>

          <button
            type="button"
            aria-label="Dismiss success message"
            onClick={() =>
              setSuccessMessage("")
            }
          >
            <X size={17} />
          </button>

        </div>
      )}

      {/* Error message */}
      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >

          <AlertCircle
            size={20}
            className="shrink-0"
          />

          <p className="flex-1">
            {actionError}
          </p>

          <button
            type="button"
            aria-label="Dismiss error message"
            onClick={() => setActionError("")}
          >
            <X size={17} />
          </button>

        </div>
      )}

      {/* Unsaved changes notification */}
      {hasUnsavedChanges && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">

          <p className="flex items-center gap-2 text-sm text-amber-800">
            <AlertCircle size={17} />
            You have unsaved changes.
          </p>

          <button
            type="button"
            onClick={discardChanges}
            disabled={busy}
            className="text-xs font-semibold text-amber-800 underline disabled:opacity-50"
          >
            Discard changes
          </button>

        </div>
      )}

      <form
        onSubmit={handleSave}
        noValidate
        className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1.65fr_1fr]"
      >

        {/* Left column */}
        <div className="min-w-0 space-y-6">

          {/* Business information */}
          <ProfileCard
            title="Business information"
            description="Registered business and contact information."
            icon={<Store size={22} />}
          >

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              <FormField
                {...fieldProps}
                name="businessName"
                label="Business name"
                value={form.businessName}
                error={errors.businessName}
                required
                maxLength={150}
                placeholder="Enter business name"
              />

              <FormField
                {...fieldProps}
                name="contactName"
                label="Contact person"
                value={form.contactName}
                error={errors.contactName}
                required
                maxLength={80}
                placeholder="Enter contact name"
              />

              <div>

                <FormField
                  {...fieldProps}
                  name="contactEmail"
                  label="Registered email"
                  type="email"
                  value={form.contactEmail}
                  readOnly
                />

                <p className="mt-2 text-xs leading-relaxed text-gray-400">
                  Contact the administrator to
                  change your registered email.
                </p>

              </div>

              <FormField
                {...fieldProps}
                name="contactPhone"
                label="Phone number"
                type="tel"
                value={form.contactPhone}
                error={errors.contactPhone}
                required
                maxLength={20}
                placeholder="+91 98765 43210"
              />

            </div>
          </ProfileCard>

          {/* Business address */}
          <ProfileCard
            title="Business address"
            description="Provide the address associated with your business."
            icon={<MapPin size={22} />}
          >

            <div className="space-y-5">

              <FormField
                {...fieldProps}
                name="addressLine1"
                label="Address line 1"
                value={form.addressLine1}
                error={errors.addressLine1}
                required
                maxLength={200}
                placeholder="Building, street and area"
              />

              <FormField
                {...fieldProps}
                name="addressLine2"
                label="Address line 2 (optional)"
                value={form.addressLine2}
                error={errors.addressLine2}
                maxLength={200}
                placeholder="Landmark or additional address details"
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <FormField
                  {...fieldProps}
                  name="city"
                  label="City"
                  value={form.city}
                  error={errors.city}
                  required
                  maxLength={100}
                  placeholder="Enter city"
                />

                <FormField
                  {...fieldProps}
                  name="state"
                  label="State"
                  value={form.state}
                  error={errors.state}
                  required
                  maxLength={100}
                  placeholder="Enter state"
                />

                <FormField
                  {...fieldProps}
                  name="postalCode"
                  label="Postal code"
                  value={form.postalCode}
                  error={errors.postalCode}
                  required
                  maxLength={12}
                  placeholder="Enter postal code"
                />

                <FormField
                  {...fieldProps}
                  name="country"
                  label="Country"
                  value={form.country}
                  error={errors.country}
                  required
                  maxLength={100}
                  placeholder="Enter country"
                />

              </div>
            </div>

          </ProfileCard>

        </div>

        {/* Right column */}
        <aside className="min-w-0 space-y-6">

          {/* Onboarding progress */}
          <ProfileCard
            title="Onboarding progress"
            description="Track your marketplace application."
            icon={<ShieldCheck size={22} />}
          >

            <div className="flex items-end justify-between">

              <p className="text-3xl font-semibold text-[#164E41]">
                {progress}%
              </p>

              <p className="text-xs text-gray-500">
                {progressSteps.filter(
                  (step) => step.completed
                ).length}{" "}
                of 5 completed
              </p>

            </div>

            <div
              role="progressbar"
              aria-label="Onboarding progress"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-4 h-2 overflow-hidden rounded-full bg-[#E7E5DC]"
            >
              <div
                style={{
                  width: `${progress}%`,
                }}
                className="h-full rounded-full bg-[#164E41] transition-all duration-300"
              />
            </div>

            <div className="mt-6 space-y-5">

              {progressSteps.map((step) => (
                <div
                  key={step.title}
                  className="flex items-center gap-3"
                >

                  {step.completed ? (
                    <CheckCircle2
                      size={21}
                      className="shrink-0 text-emerald-600"
                    />
                  ) : (
                    <Circle
                      size={21}
                      className="shrink-0 text-gray-300"
                    />
                  )}

                  <p
                    className={`flex-1 text-sm ${
                      step.completed
                        ? "font-medium text-[#292D29]"
                        : "text-gray-500"
                    }`}
                  >
                    {step.title}
                  </p>

                  <span className="text-[10px] text-gray-400">
                    {step.completed
                      ? "Done"
                      : "Pending"}
                  </span>

                </div>
              ))}

            </div>
          </ProfileCard>

          {/* Application actions */}
          <ProfileCard
            title="Application actions"
            description="Save and submit your business information."
            icon={<Send size={21} />}
          >

            <div className="mb-5 flex items-center justify-between gap-3 rounded-xl bg-[#F7F4EC] p-4">

              <span className="text-xs text-gray-500">
                Application status
              </span>

              <span className="text-xs font-semibold text-[#164E41]">
                {currentStatus.label}
              </span>

            </div>

            {permissions.canEditProfile ? (
              <div className="space-y-3">

                <button
                  type="submit"
                  disabled={
                    busy ||
                    !hasUnsavedChanges
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#164E41] px-4 py-3.5 text-sm font-medium text-white hover:bg-[#103D33] disabled:opacity-50"
                >

                  {saving ? (
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={18} />
                  )}

                  {saving
                    ? "Saving profile..."
                    : "Save business profile"}

                </button>

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmation(true)
                  }
                  disabled={!canSubmit}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#164E41] px-4 py-3.5 text-sm font-medium text-[#164E41] hover:bg-[#164E41]/5 disabled:opacity-40"
                >
                  <Send size={17} />
                  Submit for review
                </button>

                {!canSubmit && (
                  <p className="text-center text-xs leading-relaxed text-gray-500">
                    {hasUnsavedChanges
                      ? "Save your changes before submitting."
                      : "Complete all required information before submitting."}
                  </p>
                )}

              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">

                <LockKeyhole
                  size={19}
                  className="shrink-0 text-gray-500"
                />

                <p className="text-xs leading-relaxed text-gray-600">
                  Editing and submission are
                  unavailable for your current
                  application status.
                </p>

              </div>
            )}

            {/* Submission confirmation */}
            {showConfirmation && canSubmit && (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">

                <h3 className="text-sm font-semibold text-amber-900">
                  Submit your application?
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-amber-800">
                  Your business information will be
                  sent for administrative review.
                  You will not be able to edit it
                  after submission.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmation(false)
                    }
                    className="flex-1 rounded-lg border border-amber-300 px-3 py-2.5 text-xs font-medium text-amber-900"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={
                      handleSubmitApplication
                    }
                    className="flex-1 rounded-lg bg-[#164E41] px-3 py-2.5 text-xs font-medium text-white"
                  >
                    Confirm submit
                  </button>

                </div>

              </div>
            )}

            {submitting && (
              <div
                role="status"
                className="mt-4 flex items-center justify-center gap-2 text-sm text-[#164E41]"
              >
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
                Submitting application...
              </div>
            )}

          </ProfileCard>

          {/* Selling permission information */}
          <section className="rounded-2xl border border-[#D9E5D5] bg-[#D9E5D5]/40 p-5">

            <div className="flex items-center gap-2 text-[#164E41]">

              <ShieldCheck size={21} />

              <h3 className="font-semibold">
                Selling privileges
              </h3>

            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#164E41]">
              {permissions.canSell
                ? "Your business is eligible for selling. Marketplace tools will become available as their respective modules are enabled."
                : vendor.status === "suspended"
                  ? "Selling privileges are restricted while your business is suspended."
                  : awaitingCommission
                    ? "Awaiting commission configuration by the marketplace administrator."
                    : "Product listings, inventory and order management require administrative approval and current selling eligibility, including a valid commission rate."}
            </p>

          </section>

        </aside>

      </form>

    </div>
  );
}