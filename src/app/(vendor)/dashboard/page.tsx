"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import {
  Store,
  ShieldCheck,
  CheckCircle2,
  Circle,
  Clock3,
  AlertCircle,
  AlertTriangle,
  Package,
  Boxes,
  ShoppingBag,
  Wallet,
  Percent,
  ArrowRight,
  RefreshCw,
  LockKeyhole,
  MapPin,
  Mail,
  Phone,
  UserRound,
  ClipboardCheck,
  LoaderCircle,
} from "lucide-react";

import { useAuthStore } from "@/store/authStore";

import {
  getVendorProfile,
  getVendorErrorMessage,
} from "@/services/vendorService";

import type {
  VendorProfileResponse,
  VendorStatus,
} from "@/types/vendor";

// Business status configuration.
const statusConfig: Record<
  VendorStatus,
  {
    label: string;
    className: string;
  }
> = {
  invited: {
    label: "Invited",
    className: "bg-blue-50 text-blue-700",
  },

  pending_review: {
    label: "Pending review",
    className: "bg-amber-50 text-amber-700",
  },

  approved: {
    label: "Approved",
    className: "bg-emerald-50 text-emerald-700",
  },

  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-700",
  },

  suspended: {
    label: "Suspended",
    className: "bg-gray-100 text-gray-700",
  },
};

// Marketplace modules.
// These will be enabled in later development phases.
const marketplaceTools = [
  {
    title: "Product management",
    description:
      "Create and manage your marketplace product listings.",
    icon: Package,
    href: "/products",
    implemented: false,
  },
  {
    title: "Inventory management",
    description:
      "Monitor availability and update product stock.",
    icon: Boxes,
    href: "/inventory",
    implemented: false,
  },
  {
    title: "Order fulfilment",
    description:
      "Manage and fulfil your assigned customer orders.",
    icon: ShoppingBag,
    href: "/orders",
    implemented: false,
  },
  {
    title: "Earnings and settlements",
    description:
      "Track sales revenue, commissions and settlements.",
    icon: Wallet,
    href: "/earnings",
    implemented: false,
  },
];

// Format date.
const formatDate = (
  value?: string | null
) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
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

// Dashboard loading skeleton.
function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">

      <div className="h-44 rounded-2xl bg-[#D9E5D5]" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {Array.from({ length: 4 }).map(
          (_, index) => (
            <div
              key={index}
              className="space-y-4 rounded-2xl border border-[#E7E5DC] bg-white p-5"
            >
              <div className="h-4 w-24 rounded bg-gray-200" />

              <div className="h-8 w-28 rounded bg-gray-200" />

              <div className="h-3 w-32 rounded bg-gray-100" />
            </div>
          )
        )}

      </div>

      <div className="h-24 rounded-2xl bg-gray-200" />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {Array.from({ length: 2 }).map(
          (_, index) => (
            <div
              key={index}
              className="space-y-5 rounded-2xl border border-[#E7E5DC] bg-white p-6"
            >

              <div className="h-5 w-40 rounded bg-gray-200" />

              {Array.from({ length: 5 }).map(
                (_, row) => (
                  <div
                    key={row}
                    className="h-10 rounded-lg bg-gray-100"
                  />
                )
              )}

            </div>
          )
        )}

      </div>

    </div>
  );
}

export default function VendorDashboardPage() {
  const user = useAuthStore(
    (state) => state.user
  );

  // Backend profile data.
  const [profile, setProfile] =
    useState<VendorProfileResponse | null>(
      null
    );

  // Request state.
  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  // Retrieve vendor information.
  useEffect(() => {
    const controller =
      new AbortController();

    let active = true;

    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const response =
          await getVendorProfile(
            controller.signal
          );

        if (
          !active ||
          controller.signal.aborted
        ) {
          return;
        }

        setProfile(response);

      } catch (err: unknown) {
        if (
          !active ||
          controller.signal.aborted
        ) {
          return;
        }

        setProfile(null);

        setError(
          getVendorErrorMessage(
            err,
            "Unable to load your vendor dashboard."
          )
        );

      } finally {
        if (
          active &&
          !controller.signal.aborted
        ) {
          setLoading(false);
        }
      }
    };

    void loadDashboard();

    return () => {
      active = false;
      controller.abort();
    };
  }, [refreshKey, user?.id]);

  // Refresh dashboard.
  const refreshDashboard = () => {
    setRefreshKey(
      (previous) => previous + 1
    );
  };

  // Loading state.
  if (loading) {
    return <DashboardSkeleton />;
  }

  // Error state.
  if (error || !profile) {
    return (
      <section
        role="alert"
        className="flex flex-col items-center rounded-2xl border border-[#E7E5DC] bg-white px-6 py-16 text-center shadow-sm"
      >

        <div className="rounded-2xl bg-red-50 p-4 text-red-600">
          <AlertCircle size={34} />
        </div>

        <h2 className="mt-5 text-xl font-semibold text-[#292D29]">
          Unable to load dashboard
        </h2>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-gray-500">
          {error ||
            "Your vendor information is unavailable."}
        </p>

        <button
          type="button"
          onClick={refreshDashboard}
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

  const firstName =
    user?.name.trim().split(/\s+/)[0] ||
    "Vendor";

  // Backend-confirmed onboarding milestones.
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
      description:
        "Your marketplace seller account exists.",
      completed: true,
    },

    {
      title: "Invitation accepted",
      description:
        "Your vendor password has been configured.",
      completed:
        onboarding.hasAcceptedInvitation,
    },

    {
      title: "Business profile completed",
      description:
        "Required business information has been saved.",
      completed:
        onboarding.isBusinessProfileComplete,
    },

    {
      title: "Application submitted",
      description:
        "Your application has been sent for review.",
      completed:
        onboarding.isOnboardingSubmitted,
    },

    {
      title: "Administrative approval completed",
      description:
        "Your business has received administrative approval.",
      completed:
        onboarding.hasCompletedApproval,
    },
  ];

  const completedSteps =
    progressSteps.filter(
      (step) => step.completed
    ).length;

  const progress = Math.round(
    (completedSteps / progressSteps.length) *
      100
  );

  // Summary cards.
  const summaryCards = [
    {
      title: "Business status",
      value: currentStatus.label,
      description: "Current business status",
      icon: Store,
      iconClass: "bg-blue-50 text-blue-700",
    },
    {
      title: "Onboarding progress",
      value: `${progress}%`,
      description:
        `${completedSteps} of 5 milestones completed`,
      icon: ClipboardCheck,
      iconClass: "bg-[#D9E5D5] text-[#164E41]",
    },
    {
      title: "Selling access",
      value: permissions.canSell
        ? "Eligible"
        : "Restricted",
      description: permissions.canSell
        ? "Business eligibility confirmed"
        : awaitingCommission
          ? "Awaiting commission configuration"
          : "Selling privileges unavailable",
      icon: ShieldCheck,
      iconClass: permissions.canSell
        ? "bg-emerald-50 text-emerald-700"
        : "bg-amber-50 text-amber-700",
    },
    {
      title: "Commission rate",
      value:
        commissionRate !== null
          ? `${commissionRate}%`
          : "Not set",
      description:
        "Marketplace commission",
      icon: Percent,
      iconClass: "bg-purple-50 text-purple-700",
    },
  ];

  // Status-aware dashboard banner.
  const banner = (() => {
    switch (vendor.status) {
      case "invited":
        if (
          !onboarding.hasAcceptedInvitation
        ) {
          return {
            title:
              "Invitation acceptance required",

            description:
              "Accept your invitation before completing your business profile. Contact the administrator if you require a new invitation.",

            className:
              "border-amber-200 bg-amber-50 text-amber-800",

            icon: AlertTriangle,

            action: null,
          };
        }

        if (
          onboarding.isBusinessProfileComplete
        ) {
          return {
            title:
              "Your business profile is ready",

            description:
              "Review your saved business information and submit your application for administrative approval.",

            className:
              "border-blue-200 bg-blue-50 text-blue-800",

            icon: ClipboardCheck,

            action: {
              label: "Submit application",
              href: "/business-profile",
            },
          };
        }

        return {
          title:
            "Complete your business onboarding",

          description:
            "Provide the required business and address information to submit your application for review.",

          className:
            "border-amber-200 bg-amber-50 text-amber-800",

          icon: AlertTriangle,

          action: {
            label: "Complete profile",
            href: "/business-profile",
          },
        };

      case "pending_review":
        return {
          title:
            "Your application is under review",

          description:
            "Your business information has been submitted successfully. Selling privileges remain restricted until administrative approval.",

          className:
            "border-blue-200 bg-blue-50 text-blue-800",

          icon: Clock3,

          action: {
            label: "View application",
            href: "/business-profile",
          },
        };

      case "approved":
        return {
          title: permissions.canSell
            ? "Your business is approved"
            : awaitingCommission
              ? "Awaiting commission configuration"
              : "Selling access requires attention",

          description: permissions.canSell
            ? "Your business is eligible to sell on Bite Ritual. Marketplace tools will become available as their respective modules are enabled."
            : awaitingCommission
              ? "Your business is approved, but a valid commission rate must be configured by the administrator before you can sell. Other eligibility requirements still apply."
              : "Your business has been approved, but one or more selling eligibility requirements remain unmet. Contact the administrator.",

          className: permissions.canSell
            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
            : "border-amber-200 bg-amber-50 text-amber-800",

          icon: permissions.canSell
            ? CheckCircle2
            : AlertTriangle,

          action: {
            label: "View business profile",
            href: "/business-profile",
          },
        };

      case "rejected":
        return {
          title:
            "Your application was rejected",

          description:
            "Review the rejection reason and contact the marketplace administrator for assistance.",

          className:
            "border-red-200 bg-red-50 text-red-800",

          icon: AlertCircle,

          action: {
            label: "View application",
            href: "/business-profile",
          },
        };

      case "suspended":
        return {
          title:
            "Your selling privileges are suspended",

          description:
            "Your account remains accessible, but new selling activity is restricted. Contact the marketplace administrator for assistance.",

          className:
            "border-red-200 bg-red-50 text-red-800",

          icon: LockKeyhole,

          action: {
            label: "View business profile",
            href: "/business-profile",
          },
        };
    }
  })();

  const BannerIcon = banner.icon;

  return (
    <div className="space-y-6">

      {/* Welcome section */}
      <section className="relative overflow-hidden rounded-2xl bg-[#164E41] p-6 text-white shadow-sm sm:p-8">

        {/* Decorative background */}
        <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -right-8 -top-16 h-64 w-64 rounded-full border border-white/10" />

        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">

          <div>

            <p className="text-xs font-medium uppercase tracking-[0.25em] text-[#D9E5D5]">
              Your seller workspace
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Welcome, {firstName}.
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#D9E5D5]">
              Manage your business, track your
              marketplace onboarding and prepare
              your store for selling on Bite Ritual.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs text-[#D9E5D5]">
              <Store size={15} />

              <span className="break-words">
                {vendor.businessName}
              </span>
            </div>

          </div>

          <button
            type="button"
            onClick={refreshDashboard}
            disabled={loading}
            className="flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/20 disabled:opacity-50"
          >

            {loading ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <RefreshCw size={17} />
            )}

            Refresh

          </button>

        </div>

      </section>

      {/* Dashboard summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm"
            >

              <div className="flex items-center justify-between gap-3">

                <p className="text-sm font-medium text-gray-500">
                  {card.title}
                </p>

                <div
                  className={`shrink-0 rounded-xl p-3 ${card.iconClass}`}
                >
                  <Icon
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

              </div>

              <p className="mt-4 break-words text-2xl font-semibold tracking-tight text-[#292D29]">
                {card.value}
              </p>

              <p className="mt-2 text-xs leading-relaxed text-gray-400">
                {card.description}
              </p>

            </div>
          );
        })}

      </section>

      {/* Vendor status banner */}
      <section
        className={`rounded-2xl border p-5 sm:p-6 ${banner.className}`}
      >

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

          <div className="flex items-start gap-4">

            <div className="shrink-0 rounded-xl bg-white/60 p-3">

              <BannerIcon size={26} />

            </div>

            <div className="min-w-0">

              <h3 className="font-semibold">
                {banner.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed">
                {banner.description}
              </p>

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

          </div>

          {banner.action && (
            <Link
              href={banner.action.href}
              className="flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#164E41] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#103D33] lg:self-center"
            >
              {banner.action.label}

              <ArrowRight size={17} />

            </Link>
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

      {/* Onboarding and marketplace tools */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">

        {/* Onboarding progress */}
        <section className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm sm:p-6">

          <div className="flex items-start justify-between gap-4">

            <div>

              <h3 className="text-lg font-semibold text-[#292D29]">
                Onboarding progress
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-gray-500">
                Track your business application
                milestones.
              </p>

            </div>

            <div className="rounded-xl bg-[#D9E5D5]/60 p-3 text-[#164E41]">
              <ShieldCheck size={23} />
            </div>

          </div>

          {/* Progress bar */}
          <div className="mt-6 flex items-end justify-between">

            <p className="text-3xl font-semibold text-[#164E41]">
              {progress}%
            </p>

            <p className="text-xs text-gray-500">
              {completedSteps} of 5 completed
            </p>

          </div>

          <div
            role="progressbar"
            aria-label="Vendor onboarding progress"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-3 h-2 overflow-hidden rounded-full bg-[#E7E5DC]"
          >

            <div
              style={{
                width: `${progress}%`,
              }}
              className="h-full rounded-full bg-[#164E41] transition-all duration-300"
            />

          </div>

          {/* Milestones */}
          <div className="mt-7 space-y-5">

            {progressSteps.map((step) => (
              <div
                key={step.title}
                className="flex items-start gap-3"
              >

                {step.completed ? (
                  <CheckCircle2
                    size={22}
                    className="mt-0.5 shrink-0 text-emerald-600"
                  />
                ) : (
                  <Circle
                    size={22}
                    className="mt-0.5 shrink-0 text-gray-300"
                  />
                )}

                <div className="min-w-0 flex-1">

                  <p className="text-sm font-medium text-[#292D29]">
                    {step.title}
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-gray-500">
                    {step.description}
                  </p>

                </div>

                <span
                  className={`shrink-0 text-[10px] font-medium ${
                    step.completed
                      ? "text-emerald-600"
                      : "text-gray-400"
                  }`}
                >
                  {step.completed
                    ? "Completed"
                    : "Pending"}
                </span>

              </div>
            ))}

          </div>

          <Link
            href="/business-profile"
            className="mt-7 flex items-center justify-center gap-2 rounded-xl border border-[#164E41] px-5 py-3 text-sm font-medium text-[#164E41] transition hover:bg-[#164E41]/5"
          >
            View business profile

            <ArrowRight size={17} />

          </Link>

        </section>

        {/* Marketplace tools */}
        <section className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm sm:p-6">

          <div className="flex items-start justify-between gap-4">

            <div>

              <h3 className="text-lg font-semibold text-[#292D29]">
                Marketplace tools
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-gray-500">
                Manage your marketplace operations.
              </p>

            </div>

            <div className="rounded-xl bg-[#D9E5D5]/60 p-3 text-[#164E41]">
              <Package size={23} />
            </div>

          </div>

          <div className="mt-6 space-y-3">

            {marketplaceTools.map((tool) => {
              const Icon = tool.icon;

              const enabled =
                permissions.canSell &&
                tool.implemented;

              const restrictionLabel =
                permissions.canSell
                  ? "Coming soon"
                  : "Locked";

              const content = (
                <>

                  <div
                    className={`shrink-0 rounded-xl p-3 ${
                      enabled
                        ? "bg-[#D9E5D5] text-[#164E41]"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    <Icon size={22} />
                  </div>

                  <div className="min-w-0 flex-1">

                    <p className="text-sm font-semibold text-[#292D29]">
                      {tool.title}
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-gray-500">
                      {tool.description}
                    </p>

                  </div>

                  {enabled ? (
                    <ArrowRight
                      size={18}
                      className="shrink-0 text-[#164E41]"
                    />
                  ) : (
                    <div className="flex shrink-0 flex-col items-center gap-1 text-gray-400">

                      {permissions.canSell ? (
                        <Clock3 size={15} />
                      ) : (
                        <LockKeyhole size={15} />
                      )}

                      <span className="text-[10px]">
                        {restrictionLabel}
                      </span>

                    </div>
                  )}

                </>
              );

              if (enabled) {
                return (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className="flex items-center gap-3 rounded-xl border border-[#E7E5DC] p-4 transition hover:border-[#164E41]"
                  >
                    {content}
                  </Link>
                );
              }

              return (
                <div
                  key={tool.href}
                  aria-disabled="true"
                  className="flex items-center gap-3 rounded-xl border border-[#E7E5DC] bg-gray-50/60 p-4"
                >
                  {content}
                </div>
              );
            })}

          </div>

          <div className="mt-5 flex items-start gap-3 rounded-xl bg-[#F7F4EC] p-4">

            <ShieldCheck
              size={20}
              className="shrink-0 text-[#164E41]"
            />

            <p className="text-xs leading-relaxed text-gray-600">
              {permissions.canSell
                ? "Your business is eligible to sell. Individual tools will be enabled when their modules are ready."
                : vendor.status === "suspended"
                  ? "Selling tools are restricted while your business is suspended."
                  : awaitingCommission
                    ? "Awaiting commission configuration by the marketplace administrator."
                    : "Marketplace selling tools require administrative approval, an eligible vendor account and a valid commission rate."}
            </p>

          </div>

        </section>

      </div>

      {/* Business overview */}
      <section className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div className="flex items-start gap-3">

            <div className="rounded-xl bg-[#D9E5D5] p-3 text-[#164E41]">

              <Store size={24} />

            </div>

            <div>

              <h3 className="text-lg font-semibold text-[#292D29]">
                Business overview
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Your registered marketplace business.
              </p>

            </div>

          </div>

          <span
            className={`self-start rounded-full px-3 py-1.5 text-xs font-medium ${currentStatus.className}`}
          >
            {currentStatus.label}
          </span>

        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-xl border border-[#E7E5DC] p-4">

            <div className="flex items-center gap-2 text-gray-500">

              <Store size={16} />

              <p className="text-xs">
                Business name
              </p>

            </div>

            <p className="mt-3 break-words text-sm font-semibold text-[#292D29]">
              {vendor.businessName}
            </p>

          </div>

          <div className="rounded-xl border border-[#E7E5DC] p-4">

            <div className="flex items-center gap-2 text-gray-500">

              <UserRound size={16} />

              <p className="text-xs">
                Contact person
              </p>

            </div>

            <p className="mt-3 break-words text-sm font-semibold text-[#292D29]">
              {vendor.contactName}
            </p>

          </div>

          <div className="rounded-xl border border-[#E7E5DC] p-4">

            <div className="flex items-center gap-2 text-gray-500">

              <Mail size={16} />

              <p className="text-xs">
                Registered email
              </p>

            </div>

            <p className="mt-3 break-all text-sm font-semibold text-[#292D29]">
              {vendor.contactEmail}
            </p>

          </div>

          <div className="rounded-xl border border-[#E7E5DC] p-4">

            <div className="flex items-center gap-2 text-gray-500">

              <Phone size={16} />

              <p className="text-xs">
                Contact phone
              </p>

            </div>

            <p className="mt-3 break-words text-sm font-semibold text-[#292D29]">
              {vendor.contactPhone}
            </p>

          </div>

          <div className="rounded-xl border border-[#E7E5DC] p-4">

            <div className="flex items-center gap-2 text-gray-500">

              <MapPin size={16} />

              <p className="text-xs">
                Business location
              </p>

            </div>

            <p className="mt-3 break-words text-sm font-semibold text-[#292D29]">

              {onboarding.hasBusinessAddress &&
              vendor.businessAddress
                ? [
                    vendor.businessAddress.city,
                    vendor.businessAddress.state,
                    vendor.businessAddress.country,
                  ]
                    .filter(Boolean)
                    .join(", ")
                : "Not submitted"}

            </p>

          </div>

          <div className="rounded-xl border border-[#E7E5DC] p-4">

            <div className="flex items-center gap-2 text-gray-500">

              <Clock3 size={16} />

              <p className="text-xs">
                Member since
              </p>

            </div>

            <p className="mt-3 text-sm font-semibold text-[#292D29]">
              {formatDate(vendor.createdAt)}
            </p>

          </div>

        </div>

        <div className="mt-6 flex justify-end border-t border-[#E7E5DC] pt-5">

          <Link
            href="/business-profile"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#164E41] hover:underline"
          >
            Manage business profile

            <ArrowRight size={17} />

          </Link>

        </div>

      </section>

    </div>
  );
}