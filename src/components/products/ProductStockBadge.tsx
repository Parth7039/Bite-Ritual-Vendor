import {
  CheckCircle2,
  AlertTriangle,
  PackageX,
} from "lucide-react";

import {
  getProductInventoryStatus,
  formatProductQuantity,
  DEFAULT_LOW_STOCK_THRESHOLD,
} from "@/utils/product";

interface ProductStockBadgeProps {
  stock: number;
  threshold?: number;
  showQuantity?: boolean;
  className?: string;
}

const inventoryConfig = {
  in_stock: {
    label: "In Stock",
    icon: CheckCircle2,
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
  },

  low_stock: {
    label: "Low Stock",
    icon: AlertTriangle,
    className:
      "border-amber-200 bg-amber-50 text-amber-700",
  },

  out_of_stock: {
    label: "Out of Stock",
    icon: PackageX,
    className:
      "border-red-200 bg-red-50 text-red-700",
  },
};

export default function ProductStockBadge({
  stock,
  threshold = DEFAULT_LOW_STOCK_THRESHOLD,
  showQuantity = true,
  className = "",
}: ProductStockBadgeProps) {
  const status = getProductInventoryStatus(
    stock,
    threshold
  );

  const config = inventoryConfig[status];

  const Icon = config.icon;

  return (
    <div className={`space-y-1.5 ${className}`}>
      {showQuantity && (
        <p className="text-sm font-semibold text-[#292D29]">
          {formatProductQuantity(stock)}

          <span className="ml-1 text-xs font-normal text-gray-500">
            {stock === 1 ? "unit" : "units"}
          </span>
        </p>
      )}

      <span
        className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium ${config.className}`}
      >
        <Icon size={13} strokeWidth={1.8} />

        {config.label}
      </span>
    </div>
  );
}