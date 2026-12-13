import {
  Package,
  FileText,
  Clock3,
  CheckCircle2,
  Globe,
  AlertTriangle,
  PackageX,
  Archive,
} from "lucide-react";

import type {
  VendorProductStatistics,
} from "@/types/product";

import {
  formatProductQuantity,
} from "@/utils/product";

interface ProductStatisticsProps {
  statistics?: VendorProductStatistics | null;
  isLoading?: boolean;
  lowStockThreshold?: number;
}

export default function ProductStatistics({
  statistics,
  isLoading = false,
  lowStockThreshold = 10,
}: ProductStatisticsProps) {
  const cards = [
    {
      title: "Total Products",
      value: statistics?.total,
      description: "Non-archived catalogue products",
      icon: Package,
      iconClass:
        "bg-[#164E41]/10 text-[#164E41]",
    },
    {
      title: "Draft Products",
      value: statistics?.draft,
      description: "Products being prepared",
      icon: FileText,
      iconClass: "bg-gray-100 text-gray-600",
    },
    {
      title: "Pending Review",
      value: statistics?.pendingReview,
      description: "Awaiting administrator review",
      icon: Clock3,
      iconClass: "bg-amber-50 text-amber-700",
    },
    {
      title: "Approved Products",
      value: statistics?.approved,
      description: "Administratively approved",
      icon: CheckCircle2,
      iconClass:
        "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Published Products",
      value: statistics?.published,
      description: "Listings marked as published",
      icon: Globe,
      iconClass: "bg-blue-50 text-blue-700",
    },
    {
      title: "Low Stock",
      value: statistics?.lowStock,
      description: `Between 1 and ${lowStockThreshold} units`,
      icon: AlertTriangle,
      iconClass: "bg-orange-50 text-orange-700",
    },
    {
      title: "Out of Stock",
      value: statistics?.outOfStock,
      description: "Products with no inventory",
      icon: PackageX,
      iconClass: "bg-red-50 text-red-700",
    },
    {
      title: "Archived Products",
      value: statistics?.archived,
      description: "Removed from active catalogue",
      icon: Archive,
      iconClass: "bg-gray-100 text-gray-600",
    },
  ];

  return (
    <section
      aria-label="Product catalogue statistics"
      aria-busy={isLoading}
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-gray-500">
                {card.title}
              </p>

              <div
                className={`rounded-xl p-3 ${card.iconClass}`}
              >
                <Icon
                  size={21}
                  strokeWidth={1.8}
                />
              </div>
            </div>

            {isLoading ? (
              <div className="mt-4 h-9 w-20 animate-pulse rounded-lg bg-[#F7F4EC]" />
            ) : (
              <p className="mt-4 text-3xl font-semibold tracking-tight text-[#292D29]">
                {card.value === undefined
                  ? "—"
                  : formatProductQuantity(
                      card.value
                    )}
              </p>
            )}

            <p className="mt-2 text-xs leading-relaxed text-gray-500">
              {card.description}
            </p>
          </div>
        );
      })}
    </section>
  );
}