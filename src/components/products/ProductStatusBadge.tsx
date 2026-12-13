import {
  FileText,
  Clock3,
  CheckCircle2,
  XCircle,
  Globe,
  EyeOff,
  Archive,
  ShieldAlert,
} from "lucide-react";

import type {
  ProductApprovalStatus,
} from "@/types/product";

interface ProductStatusBadgeProps {
  status: ProductApprovalStatus;

  isActive?: boolean;

  isArchived?: boolean;

  isAdminRestricted?: boolean;

  showPublication?: boolean;

  className?: string;
}

const statusConfig = {
  draft: {
    label: "Draft",
    icon: FileText,
    className:
      "border-gray-200 bg-gray-50 text-gray-600",
  },

  pending_review: {
    label: "Pending Review",
    icon: Clock3,
    className:
      "border-amber-200 bg-amber-50 text-amber-700",
  },

  approved: {
    label: "Approved",
    icon: CheckCircle2,
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
  },

  rejected: {
    label: "Rejected",
    icon: XCircle,
    className:
      "border-red-200 bg-red-50 text-red-700",
  },
};

const badgeClass =
  "inline-flex w-fit items-center gap-1.5 " +
  "whitespace-nowrap rounded-full border " +
  "px-2.5 py-1 text-[11px] font-medium";

export default function ProductStatusBadge({
  status,
  isActive = false,
  isArchived = false,
  isAdminRestricted = false,
  showPublication = false,
  className = "",
}: ProductStatusBadgeProps) {
  const config = statusConfig[status];

  const StatusIcon = config.icon;

  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 ${className}`}
    >
      {/* Approval status */}
      <span
        className={`${badgeClass} ${config.className}`}
      >
        <StatusIcon size={13} strokeWidth={1.8} />

        {config.label}
      </span>

      {/* Archive status */}
      {isArchived && (
        <span
          className={`${badgeClass} border-gray-300 bg-gray-100 text-gray-600`}
        >
          <Archive size={13} />

          Archived
        </span>
      )}

      {/* Administrative restriction */}
      {isAdminRestricted && (
        <span
          className={`${badgeClass} border-red-200 bg-red-50 text-red-700`}
        >
          <ShieldAlert size={13} />

          Restricted
        </span>
      )}

      {/* Publication status */}
      {showPublication &&
        !isArchived &&
        !isAdminRestricted && (
          <span
            className={`${badgeClass} ${
              isActive && status === "approved"
                ? "border-emerald-200 bg-emerald-50 text-[#164E41]"
                : "border-gray-200 bg-gray-50 text-gray-500"
            }`}
          >
            {isActive && status === "approved" ? (
              <>
                <Globe size={13} />
                Published
              </>
            ) : (
              <>
                <EyeOff size={13} />
                Unpublished
              </>
            )}
          </span>
        )}
    </div>
  );
}