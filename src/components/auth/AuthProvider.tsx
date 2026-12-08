"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";

import { getCurrentUser } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";

export default function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const setUser = useAuthStore(
    (state) => state.setUser
  );

  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      try {
        const response = await getCurrentUser();

        if (!active) return;

        // Do not overwrite a session established
        // by invitation acceptance during initialization.
        if (!useAuthStore.getState().isLoading) {
          return;
        }

        if (
          response.success &&
          response.user?.role === "vendor" &&
          response.user.isActive === true
        ) {
          setUser(response.user);
        } else {
          setUser(null);
        }
      } catch {
        if (
          active &&
          useAuthStore.getState().isLoading
        ) {
          setUser(null);
        }
      }
    };

    void initializeAuth();

    return () => {
      active = false;
    };
  }, [setUser]);

  return children;
}