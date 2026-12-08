"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import VendorGuard from "@/components/auth/VendorGuard";

import VendorSidebar from "@/components/layout/VendorSidebar";

import VendorHeader from "@/components/layout/VendorHeader";

interface VendorLayoutProps {
  children: ReactNode;
}

export default function VendorLayout({
  children,
}: VendorLayoutProps) {
  // Mobile sidebar state.
  const [isSidebarOpen, setIsSidebarOpen] =
    useState(false);

  // Toggle mobile sidebar.
  const toggleSidebar = () => {
    setIsSidebarOpen(
      (previous) => !previous
    );
  };

  // Close mobile sidebar.
  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  // Close sidebar when Escape is pressed.
  useEffect(() => {
    if (!isSidebarOpen) return;

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [isSidebarOpen]);

  // Prevent background scrolling when
  // the mobile sidebar is open.
  useEffect(() => {
    if (!isSidebarOpen) return;

    const mediaQuery = window.matchMedia(
      "(min-width: 1024px)"
    );

    // Tailwind's default lg breakpoint.
    if (mediaQuery.matches) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    // Reset sidebar state when switching
    // from mobile to desktop.
    const handleResize = (
      event: MediaQueryListEvent
    ) => {
      if (event.matches) {
        setIsSidebarOpen(false);
      }
    };

    mediaQuery.addEventListener(
      "change",
      handleResize
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      mediaQuery.removeEventListener(
        "change",
        handleResize
      );
    };
  }, [isSidebarOpen]);

  return (
    <VendorGuard>

      <div className="min-h-screen bg-[#F7F4EC]">

        {/* Vendor navigation */}
        <VendorSidebar
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
        />

        {/* Main workspace */}
        <div className="min-w-0 lg:pl-64">

          {/* Shared vendor header */}
          <VendorHeader
            onMenuClick={toggleSidebar}
            isSidebarOpen={isSidebarOpen}
          />

          {/* Dynamic page content */}
          <main
            id="vendor-main-content"
            className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
          >

            <div className="mx-auto w-full max-w-[1600px]">

              {children}

            </div>

          </main>

        </div>

      </div>

    </VendorGuard>
  );
}