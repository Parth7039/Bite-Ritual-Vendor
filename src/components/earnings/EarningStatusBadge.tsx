import {
  Clock3,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import type {
  VendorEarningStatus,
} from "@/types/earning";

import {
  earningStatusLabels,
  earningStatusStyles,
} from "@/utils/earning";

interface EarningStatusBadgeProps {
  status: VendorEarningStatus;

  className?: string;
}

const statusIcons = {
  pending_collection: Clock3,

  eligible: CheckCircle2,

  voided: XCircle,
};

export default function EarningStatusBadge({
  status,
  className = "",
}: EarningStatusBadgeProps) {
  const Icon = statusIcons[status];

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${earningStatusStyles[status]} ${className}`}
    >
      <Icon
        size={13}
        aria-hidden="true"
      />

      {earningStatusLabels[status]}
    </span>
  );
}