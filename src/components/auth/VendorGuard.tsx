"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";

import { useRouter } from "next/navigation";

import {
  LoaderCircle,
  ShieldCheck,
  LockKeyhole,
} from "lucide-react";

import { useAuthStore } from "@/store/authStore";

interface VendorGuardProps {
  children: ReactNode;
}

export default function VendorGuard({
  children,
}: VendorGuardProps) {
  const router = useRouter();

  const {
    user,
    isAuthenticated,
    isLoading,
  } = useAuthStore();

  // Verify authenticated vendor access.
  const hasVendorAccess =
    isAuthenticated &&
    user?.role === "vendor" &&
    user.isActive === true;

  // Redirect unauthorized users after authentication
  // initialization has completed.
  useEffect(() => {
    if (!isLoading && !hasVendorAccess) {
      router.replace("/login");
    }
  }, [
    isLoading,
    hasVendorAccess,
    router,
  ]);

  // Wait for AuthProvider to verify the session.
  if (isLoading) {
    return (
      <main
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="flex min-h-screen items-center justify-center bg-[#F7F4EC] p-6"
      >
        <div className="w-full max-w-sm text-center">

          <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#D9E5D5] text-[#164E41]">

            <ShieldCheck
              size={35}
              strokeWidth={1.6}
            />

            <div className="absolute -bottom-2 -right-2 rounded-full border-4 border-[#F7F4EC] bg-[#164E41] p-2 text-white">
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            </div>

          </div>

          <h2 className="mt-7 text-xl font-semibold text-[#292D29]">
            Verifying your session
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-gray-500">
            Please wait while we verify access
            to your vendor workspace.
          </p>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400">
            <LockKeyhole size={14} />
            Vendor authentication
          </div>

        </div>
      </main>
    );
  }

  // Do not render protected content while redirecting.
  if (!hasVendorAccess) {
    return (
      <main
        role="status"
        aria-live="polite"
        className="flex min-h-screen items-center justify-center bg-[#F7F4EC] p-6"
      >
        <div className="w-full max-w-sm text-center">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D9E5D5] text-[#164E41]">

            <LockKeyhole
              size={28}
              strokeWidth={1.7}
            />

          </div>

          <h2 className="mt-6 text-xl font-semibold text-[#292D29]">
            Vendor sign-in required
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-gray-500">
            You must be signed in with an active
            vendor account to access this workspace.
          </p>

          <div className="mt-5 flex items-center justify-center gap-2 text-sm text-[#164E41]">

            <LoaderCircle
              size={16}
              className="animate-spin"
            />

            Redirecting to login...

          </div>

        </div>
      </main>
    );
  }

  // Render protected content only when authorized.
  return <>{children}</>;
}