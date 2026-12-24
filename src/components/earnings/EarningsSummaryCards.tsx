import {
  ShoppingBag,
  Percent,
  Clock3,
  Wallet,
} from "lucide-react";

import type {
  VendorEarningsSummary,
} from "@/types/earning";

import {
  formatEarningAmount,
} from "@/utils/earning";

interface EarningsSummaryCardsProps {
  summary: VendorEarningsSummary;
}

export default function EarningsSummaryCards({
  summary,
}: EarningsSummaryCardsProps) {
  const cards = [
    {
      label: "Total Sales",

      amount: summary.totalSalesPaise,

      description: "Non-voided merchandise sales",

      icon: ShoppingBag,

      iconStyle: "bg-[#D9E5D5] text-[#164E41]",
    },

    {
      label: "Platform Commission",

      amount: summary.totalCommissionPaise,

      description: "Recorded marketplace commission",

      icon: Percent,

      iconStyle: "bg-[#F7F4EC] text-[#164E41]",
    },

    {
      label: "Pending Collection",

      amount: summary.pendingCollectionPaise,

      description: "Awaiting payment confirmation",

      icon: Clock3,

      iconStyle: "bg-amber-50 text-amber-700",
    },

    {
      label: "Eligible Earnings",

      amount: summary.eligibleEarningsPaise,

      description: "Eligible for future settlement",

      icon: Wallet,

      iconStyle: "bg-green-50 text-green-700",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <article
            key={card.label}
            className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm"
          >
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconStyle}`}
            >
              <Icon size={21} />
            </div>

            <p className="mt-5 text-sm font-medium text-gray-500">
              {card.label}
            </p>

            <h3 className="mt-2 break-words text-2xl font-semibold tracking-tight text-[#292D29]">
              {formatEarningAmount(card.amount)}
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-gray-500">
              {card.description}
            </p>
          </article>
        );
      })}
    </div>
  );
}