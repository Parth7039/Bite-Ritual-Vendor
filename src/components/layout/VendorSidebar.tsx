"use client";

import { useState } from "react";

import Link from "next/link";
import {
  usePathname,
  useRouter,
} from "next/navigation";

import {
  LayoutDashboard,
  Store,
  Package,
  Boxes,
  ShoppingBag,
  Wallet,
  Settings,
  LogOut,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
  AlertCircle,
  X,
} from "lucide-react";

import { useAuthStore } from "@/store/authStore";
import { logoutUser } from "@/services/authService";

interface VendorSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

// Vendor workspace navigation.
const navigationItems = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    enabled: true,
  },
  {
    label: "Business profile",
    href: "/business-profile",
    icon: Store,
    enabled: true,
  },
  {
    label: "Products",
    href: "/products",
    icon: Package,
    enabled: true,
  },
  {
    label: "Inventory",
    href: "/inventory",
    icon: Boxes,
    enabled: false,
  },
  {
    label: "Orders",
    href: "/orders",
    icon: ShoppingBag,
    enabled: true,
  },
  {
    label: "Earnings",
    href: "/earnings",
    icon: Wallet,
    enabled: true,
  },
  {
    label: "Payouts",
    href: "/payouts",
    icon: Wallet,
    enabled: true,
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    enabled: false,
  },
];

// Generate initials for the account avatar.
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

export default function VendorSidebar({
  isOpen,
  onClose,
}: VendorSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const user = useAuthStore(
    (state) => state.user
  );

  const setUser = useAuthStore(
    (state) => state.setUser
  );

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [logoutError, setLogoutError] =
    useState("");

  // Logout only from the vendor portal.
  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      setLogoutError("");

      // Remove vendor authentication cookie.
      await logoutUser();

      // Clear local authentication state.
      setUser(null);

      // Close mobile sidebar.
      onClose();

      // Redirect to vendor login.
      router.replace("/login");

    } catch {
      setLogoutError(
        "Unable to sign out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      {/* Mobile sidebar backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close vendor navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Vendor sidebar */}
      <aside
        id="vendor-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-64 flex-col bg-[#164E41] text-white transition-transform duration-300 ease-in-out lg:visible lg:translate-x-0 ${
          isOpen
            ? "visible translate-x-0"
            : "invisible -translate-x-full"
        }`}
      >

        {/* Branding section */}
        <div className="border-b border-white/10 px-6 py-7">

          <div className="flex items-start justify-between gap-3">

            <div>
              <p className="text-3xl font-semibold tracking-tight">
                bite ritual.
              </p>

              <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.28em] text-[#D9E5D5]">
                Vendor portal
              </p>
            </div>

            {/* Mobile close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="rounded-lg p-2 text-[#D9E5D5] transition hover:bg-white/10 lg:hidden"
            >
              <X size={21} />
            </button>

          </div>

          {/* Seller workspace label */}
          <div className="mt-6 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">

            <div className="rounded-lg bg-white/10 p-2.5 text-[#D9E5D5]">
              <Store size={19} />
            </div>

            <div>
              <p className="text-xs font-medium text-white">
                Seller workspace
              </p>

              <p className="mt-1 text-[10px] text-[#D9E5D5]/70">
                Marketplace management
              </p>
            </div>

          </div>

        </div>

        {/* Navigation */}
        <nav
          aria-label="Vendor navigation"
          className="min-h-0 flex-1 overflow-y-auto px-4 py-6"
        >
          <p className="mb-4 px-3 text-[10px] font-medium uppercase tracking-[0.22em] text-[#D9E5D5]/60">
            Workspace
          </p>

          <div className="space-y-1.5">

            {navigationItems.map((item) => {
              const Icon = item.icon;

              const isActive =
                pathname === item.href ||
                pathname.startsWith(
                  `${item.href}/`
                );

              // Unimplemented navigation items.
              if (!item.enabled) {
                return (
                  <div
                    key={item.href}
                    aria-disabled="true"
                    title={`${item.label} is coming soon`}
                    className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-3 text-[#D9E5D5]/45"
                  >
                    <Icon
                      size={20}
                      strokeWidth={1.7}
                      className="shrink-0"
                    />

                    <span className="flex-1 text-sm font-medium">
                      {item.label}
                    </span>

                    <LockKeyhole
                      size={13}
                      strokeWidth={1.6}
                      className="shrink-0"
                    />

                  </div>
                );
              }

              // Available navigation items.
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  aria-current={
                    isActive ? "page" : undefined
                  }
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-white/15 text-white"
                      : "text-[#D9E5D5] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon
                    size={20}
                    strokeWidth={1.7}
                    className="shrink-0"
                  />

                  <span className="flex-1">
                    {item.label}
                  </span>

                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D9E5D5]" />
                  )}

                </Link>
              );
            })}

          </div>

          {/* Workspace information */}
          <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-4">

            <div className="flex items-center gap-2 text-[#D9E5D5]">

              <ShieldCheck size={17} />

              <p className="text-xs font-medium">
                Vendor access
              </p>

            </div>

            <p className="mt-2 text-[11px] leading-relaxed text-[#D9E5D5]/70">
              Selling tools require business approval
              and marketplace authorization.
            </p>

          </div>

        </nav>

        {/* Account and logout section */}
        <div className="shrink-0 border-t border-white/10 p-4">

          {/* User information */}
          <div className="mb-4 flex items-center gap-3 px-1">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D9E5D5] text-sm font-semibold text-[#164E41]">
              {getInitials(user?.name)}
            </div>

            <div className="min-w-0 flex-1">

              <p className="truncate text-sm font-semibold text-white">
                {user?.name || "Vendor"}
              </p>

              <p className="mt-1 truncate text-[11px] text-[#D9E5D5]/70">
                {user?.email || "Vendor account"}
              </p>

            </div>

          </div>

          {/* Logout error */}
          {logoutError && (
            <div
              role="alert"
              className="mb-3 flex items-start gap-2 rounded-lg bg-red-500/15 p-3 text-xs text-red-200"
            >
              <AlertCircle
                size={16}
                className="shrink-0"
              />

              <span>{logoutError}</span>
            </div>
          )}

          {/* Logout button */}
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-sm font-medium text-[#D9E5D5] transition hover:bg-white/10 hover:text-white disabled:opacity-60"
          >
            {loggingOut ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <LogOut
                size={18}
                strokeWidth={1.7}
              />
            )}

            {loggingOut
              ? "Signing out..."
              : "Sign out"}

          </button>

          <p className="mt-4 text-center text-[10px] text-[#D9E5D5]/45">
            Bite Ritual · Vendor Portal
          </p>

        </div>

      </aside>
    </>
  );
}