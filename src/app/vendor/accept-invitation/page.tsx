
"use client";

import { useEffect, useState, FormEvent } from "react";
import { isAxiosError } from "axios";
import { acceptVendorInvitation } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";
import Link from "next/link";

export default function AcceptInvitationPage() {
  const setUser = useAuthStore((state) => state.setUser);

  const [token, setToken] = useState("");
  const [tokenChecked, setTokenChecked] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get("token") || "");
    setTokenChecked(true);
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Your invitation link is invalid or missing its token.");
      return;
    }

    if (password.length < 8 || password.length > 128) {
      setError("Password must contain between 8 and 128 characters.");
      return;
    }

    if (
      new TextEncoder().encode(password).length > 72
    ) {
      setError(
        "Password must not exceed 72 UTF-8 bytes."
      );

      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await acceptVendorInvitation({
        token,
        password,
      });

      if (
        !response.success ||
        response.user?.role !== "vendor" ||
        response.user.isActive !== true
      ) {
        throw new Error(
          "The returned account cannot access the vendor portal."
        );
      }

      setUser(response.user);
      setSuccess(true);
    } catch (err) {
      if (isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Unable to accept the invitation. Please try again."
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!tokenChecked) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F4EC] p-6">
        <p className="text-sm text-[#777D75]">Checking invitation...</p>
      </main>
    );
  }

  if (success) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F4EC] px-5 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#D9E5D5] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#D9E5D5] text-2xl text-[#164E41]">
            ✓
          </div>

          <h1 className="text-2xl font-semibold text-[#164E41]">
            Invitation accepted
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#777D75]">
            Your vendor account has been activated for sign-in. The next step
            is to complete your business profile and onboarding.
          </p>

          <Link
            href="/dashboard"
            className="mt-6 flex w-full items-center justify-center rounded-xl bg-[#164E41] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#103D33]"
          >
            Open vendor dashboard
          </Link>
          <p className="mt-4 text-xs leading-relaxed text-[#777D75]">
            Your vendor session is now active. Complete your
            business information to submit your application
            for administrative approval.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F4EC] px-5 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E5E5DF] bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#777D75]">
            CLEAN ORAL CARE
          </p>

          <h1 className="mt-5 text-2xl font-semibold text-[#164E41]">
            Accept your invitation
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#777D75]">
            Welcome to our vendor network. Create a password to access your
            vendor account.
          </p>
        </div>

        {!token ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            This invitation link is invalid or does not contain an invitation
            token. Please contact the administrator for a new invitation.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#292D29]"
              >
                Create password
              </label>

              <input
                id="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter at least 8 characters"
                className="w-full rounded-lg border border-[#D9DED7] px-4 py-3 text-sm outline-none transition focus:border-[#164E41] focus:ring-2 focus:ring-[#164E41]/10"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-[#292D29]"
              >
                Confirm password
              </label>

              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full rounded-lg border border-[#D9DED7] px-4 py-3 text-sm outline-none transition focus:border-[#164E41] focus:ring-2 focus:ring-[#164E41]/10"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-[#164E41] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#103B32] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Accepting invitation..." : "Accept invitation"}
            </button>

            <p className="text-center text-xs leading-5 text-[#777D75]">
              Your invitation link is time-limited. If it has expired, contact
              the administrator to request a new one.
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
