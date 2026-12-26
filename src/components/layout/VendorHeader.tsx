"use client";

import { usePathname } from "next/navigation";

import {
  Menu,
  X,
  ChevronRight,
  Store,
} from "lucide-react";

import { useAuthStore } from "@/store/authStore";

interface VendorHeaderProps {
  onMenuClick: () => void;
  isSidebarOpen: boolean;
}

interface PageInformation {
  title: string;
  description: string;
  breadcrumb: string;
}

// Page-specific header configuration.
const pageConfig: Record<string, PageInformation> = {
  "/dashboard": {
    title: "Dashboard",
    description: "Manage your marketplace business.",
    breadcrumb: "Overview",
  },

  "/business-profile": {
    title: "Business profile",
    description:
      "Manage your business information and onboarding.",
    breadcrumb: "Business profile",
  },

  "/products": {
    title: "Products",
    description:
      "Manage your marketplace product listings.",
    breadcrumb: "Products",
  },

  "/inventory": {
    title: "Inventory",
    description:
      "Monitor product availability and stock levels.",
    breadcrumb: "Inventory",
  },

  "/orders": {
    title: "Orders",
    description:
      "Manage and fulfil your assigned customer orders.",
    breadcrumb: "Orders",
  },

  "/earnings": {
    title: "Earnings",
    description:
      "Monitor your revenue, commissions and settlements.",
    breadcrumb: "Earnings",
  },

  "/payouts": {
    title: "Payouts",
    description: "Track vendor settlements and payments.",
    breadcrumb: "Payouts",
  },

  "/settings": {
    title: "Settings",
    description:
      "Manage your vendor account preferences.",
    breadcrumb: "Settings",
  },
};

const defaultPage: PageInformation = {
  title: "Vendor workspace",
  description: "Bite Ritual marketplace seller portal.",
  breadcrumb: "Workspace",
};

// Generate account initials.
const getInitials = (name?: string) => {
  return (
    name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "V"
  );
};

export default function VendorHeader({
  onMenuClick,
  isSidebarOpen,
}: VendorHeaderProps) {
  const pathname = usePathname();

  const user = useAuthStore(
    (state) => state.user
  );

  // Extract the parent route.
  // Example: /products/123 becomes /products.
  const basePath =
    `/${pathname.split("/")[1] || ""}`;

  const isEarningDetails =
  pathname.startsWith("/earnings/");

const currentPage: PageInformation =
  isEarningDetails
    ? {
        title: "Earnings details",
        description:
          "Review product earnings and commission breakdown.",
        breadcrumb: "Earnings",
      }
    : pageConfig[basePath] || defaultPage;

  return (
    <header className="sticky top-0 z-30 border-b border-[#E7E5DC] bg-white">

      <div className="flex min-h-22 items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">

        {/* Left header section */}
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">

          {/* Mobile sidebar toggle */}
          <button
            type="button"
            onClick={onMenuClick}
            aria-label={
              isSidebarOpen
                ? "Close vendor navigation"
                : "Open vendor navigation"
            }
            aria-expanded={isSidebarOpen}
            aria-controls="vendor-sidebar"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E7E5DC] text-[#164E41] transition hover:bg-[#F7F4EC] lg:hidden"
          >
            {isSidebarOpen ? (
              <X size={21} />
            ) : (
              <Menu size={21} />
            )}
          </button>

          {/* Page information */}
          <div className="min-w-0">

            {/* Breadcrumb */}
            <div className="mb-1.5 flex items-center gap-1.5 text-xs text-gray-400">

              <span className="hidden sm:inline">
                Workspace
              </span>

              <ChevronRight
                size={13}
                className="hidden shrink-0 sm:block"
              />

              <span className="truncate font-medium text-[#164E41]">
                {currentPage.breadcrumb}
              </span>
              {isEarningDetails && (
                <>
                  <ChevronRight
                    size={13}
                    className="shrink-0"
                  />

                  <span className="truncate text-gray-500">
                    Details
                  </span>
                </>
              )}

            </div>

            {/* Current page title */}
            <h1 className="truncate text-lg font-semibold tracking-tight text-[#292D29] sm:text-xl">
              {currentPage.title}
            </h1>

            {/* Page description */}
            <p className="mt-1 hidden truncate text-xs text-gray-500 md:block">
              {currentPage.description}
            </p>

          </div>

        </div>

        {/* Right header section */}
        <div className="flex shrink-0 items-center gap-4">

          {/* Vendor role indicator */}
          <div className="hidden items-center gap-2 rounded-lg border border-[#D9E5D5] bg-[#D9E5D5]/30 px-3 py-2 xl:flex">

            <Store
              size={15}
              className="text-[#164E41]"
            />

            <span className="text-xs font-medium text-[#164E41]">
              Vendor workspace
            </span>

          </div>

          {/* Separator */}
          <div className="hidden h-10 w-px bg-[#E7E5DC] xl:block" />

          {/* User account information */}
          <div className="flex items-center gap-3">

            {/* Account avatar */}
            <div
              title={user?.name || "Vendor"}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D9E5D5] text-sm font-semibold text-[#164E41]"
            >
              {getInitials(user?.name)}
            </div>

            {/* Account details */}
            <div className="hidden max-w-48 min-w-0 sm:block">

              <p className="truncate text-sm font-semibold text-[#292D29]">
                {user?.name || "Vendor"}
              </p>

              <p className="mt-1 truncate text-[11px] text-gray-500">
                {user?.email || "Vendor account"}
              </p>

              <p className="mt-0.5 text-[10px] font-medium text-[#164E41]">
                Marketplace seller
              </p>

            </div>

          </div>

        </div>

      </div>

    </header>
  );
}