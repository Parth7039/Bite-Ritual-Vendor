import type {
  VendorEarningStatus,
} from "@/types/earning";

// Convert integer paise into formatted INR.

const currencyFormatter =
  new Intl.NumberFormat("en-IN", {
    style: "currency",

    currency: "INR",

    minimumFractionDigits: 2,

    maximumFractionDigits: 2,
  });

export const formatEarningAmount = (
  amountPaise: number
): string => {
  if (
    !Number.isSafeInteger(amountPaise) ||
    amountPaise < 0
  ) {
    return "—";
  }

  return currencyFormatter.format(
    amountPaise / 100
  );
};

// Format commission percentage.

export const formatCommissionRate = (
  rate: number
): string => {
  return `${new Intl.NumberFormat(
    "en-IN",

    {
      maximumFractionDigits: 2,
    }
  ).format(rate)}%`;
};

// Human-readable earnings statuses.

export const earningStatusLabels: Record<
  VendorEarningStatus,
  string
> = {
  pending_collection: "Pending Collection",

  eligible: "Eligible",

  voided: "Voided",
};

// Earnings status colours.

export const earningStatusStyles: Record<
  VendorEarningStatus,
  string
> = {
  pending_collection:
    "border-amber-200 bg-amber-50 text-amber-700",

  eligible:
    "border-green-200 bg-green-50 text-green-700",

  voided:
    "border-red-200 bg-red-50 text-red-700",
};

// Format date and time in IST.

export const formatEarningDate = (
  value?: string | null,

  includeTime = false
): string => {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-IN",

    {
      timeZone: "Asia/Kolkata",

      day: "numeric",

      month: "short",

      year: "numeric",

      ...(includeTime
        ? {
            hour: "numeric" as const,

            minute: "2-digit" as const,

            hour12: true,
          }
        : {}),
    }
  ).format(date);
};