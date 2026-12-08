"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { isAxiosError } from "axios";

import {
  Store,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
  Package,
  ShoppingBag,
  IndianRupee,
  CheckCircle2,
  LogOut,
} from "lucide-react";

import {
  loginUser,
  logoutUser,
} from "@/services/authService";

import { useAuthStore } from "@/store/authStore";

const features = [
  {
    title: "Manage products and inventory",
    icon: Package,
  },
  {
    title: "Track orders and fulfilment",
    icon: ShoppingBag,
  },
  {
    title: "Monitor earnings and settlements",
    icon: IndianRupee,
  },
];

const inputClass =
  "w-full rounded-xl border border-[#E7E5DC] bg-white py-3.5 pl-11 pr-4 text-sm text-[#292D29] outline-none transition focus:border-[#164E41] focus:ring-2 focus:ring-[#164E41]/10 disabled:opacity-60";

export default function VendorLoginPage() {
  const {
    user,
    isAuthenticated,
    isLoading,
    setUser,
  } = useAuthStore();

  // Form state.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  // Request state.
  const [submitting, setSubmitting] =
    useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [error, setError] = useState("");

  // Vendor login.
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submitting || isLoading) return;

    setError("");

    const normalizedEmail =
      email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalizedEmail
      )
    ) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await loginUser({
        email: normalizedEmail,
        password,
      });

      // Verify the returned account.
      if (
        !response.success ||
        response.user?.role !== "vendor" ||
        response.user.isActive !== true
      ) {
        throw new Error(
          "This account cannot access the vendor portal."
        );
      }

      // Update authenticated vendor state.
      setUser(response.user);

      // Clear password from local state.
      setPassword("");
      setShowPassword(false);

    } catch (err: unknown) {
      if (isAxiosError(err)) {
        const message =
          err.response?.data?.message;

        setError(
          typeof message === "string"
            ? message
            : !err.response
              ? "Unable to connect to the server. Please try again."
              : "Unable to sign in. Please check your credentials."
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "Something went wrong. Please try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Temporary logout functionality.
  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      setError("");

      await logoutUser();

      setUser(null);
      setEmail("");
      setPassword("");
      setShowPassword(false);

    } catch {
      setError(
        "Unable to sign out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  // Check existing vendor session.
  if (isLoading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F7F4EC] p-6">

        <div className="rounded-2xl bg-[#D9E5D5] p-5 text-[#164E41]">
          <LoaderCircle
            size={32}
            className="animate-spin"
          />
        </div>

        <p className="text-sm text-gray-500">
          Checking your vendor session...
        </p>

      </main>
    );
  }

  const hasVendorSession =
    isAuthenticated &&
    user?.role === "vendor" &&
    user.isActive === true;

  return (
    <main className="grid min-h-screen grid-cols-1 bg-[#F7F4EC] lg:grid-cols-[1fr_1fr]">

      {/* Left branding panel */}
      <section className="relative hidden overflow-hidden bg-[#164E41] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">

        {/* Decorative background */}
        <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -bottom-56 -left-56 h-[550px] w-[550px] rounded-full border border-white/10" />

        {/* Brand */}
        <div className="relative z-10">

          <p className="text-4xl font-semibold tracking-tight">
            bite ritual.
          </p>

          <p className="mt-3 text-xs font-medium uppercase tracking-[0.3em] text-[#D9E5D5]">
            Vendor portal
          </p>

        </div>

        {/* Main branding content */}
        <div className="relative z-10 my-16">

          <p className="text-xs font-medium uppercase tracking-[0.25em] text-[#D9E5D5]">
            Your seller workspace
          </p>

          <h1 className="mt-6 text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
            Grow your business.
            <span className="mt-2 block text-[#D9E5D5]">
              Sell with confidence.
            </span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-[#D9E5D5]">
            Manage your oral care business through
            one dedicated marketplace workspace.
          </p>

          <div className="mt-10 space-y-5">

            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="flex items-center gap-4"
                >
                  <div className="rounded-xl border border-white/10 bg-white/10 p-3 text-[#D9E5D5]">
                    <Icon
                      size={21}
                      strokeWidth={1.7}
                    />
                  </div>

                  <p className="text-sm text-[#D9E5D5]">
                    {feature.title}
                  </p>
                </div>
              );
            })}

          </div>

        </div>

        {/* Brand footer */}
        <div className="relative z-10 flex items-center gap-2 border-t border-white/15 pt-6 text-xs text-[#D9E5D5]">
          <ShieldCheck size={17} />
          Bite Ritual · Seller Network
        </div>

      </section>

      {/* Right authentication panel */}
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">

        <div className="w-full max-w-md">

          {/* Mobile branding */}
          <div className="mb-8 text-center lg:hidden">

            <p className="text-3xl font-semibold tracking-tight text-[#164E41]">
              bite ritual.
            </p>

            <p className="mt-2 text-xs uppercase tracking-[0.25em] text-gray-500">
              Vendor portal
            </p>

          </div>

          <div className="rounded-3xl border border-[#E7E5DC] bg-white p-6 shadow-sm sm:p-9">

            {hasVendorSession ? (

              /* Temporary authenticated state */
              <div className="text-center">

                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <CheckCircle2 size={40} />
                </div>

                <h2 className="mt-6 text-2xl font-semibold tracking-tight text-[#292D29]">
                  Welcome, {user.name}.
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-gray-500">
                  You have successfully signed in
                  to your vendor account.
                </p>

                <div className="mt-6 space-y-4 rounded-xl border border-[#E7E5DC] bg-[#F7F4EC]/50 p-5 text-left">

                  <div>
                    <p className="text-xs text-gray-500">
                      Account email
                    </p>

                    <p className="mt-1 break-all text-sm font-medium text-[#292D29]">
                      {user.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Account role
                    </p>

                    <p className="mt-1 text-sm font-medium text-[#292D29]">
                      Vendor
                    </p>
                  </div>

                  <div className="border-t border-[#E7E5DC] pt-3">

                    <span className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700">
                      <ShieldCheck size={15} />
                      Authenticated session
                    </span>

                  </div>

                </div>

                <p className="mt-5 text-xs leading-relaxed text-gray-500">
                  Your vendor dashboard and business
                  onboarding workspace will be available
                  after the next development steps.
                </p>

                {error && (
                  <div
                    role="alert"
                    className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-[#E7E5DC] px-5 py-3.5 text-sm font-medium text-[#292D29] transition hover:bg-[#F7F4EC] disabled:opacity-60"
                >
                  {loggingOut ? (
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                  ) : (
                    <LogOut size={18} />
                  )}

                  {loggingOut
                    ? "Signing out..."
                    : "Sign out"}
                </button>

              </div>

            ) : (

              /* Vendor login form */
              <>
                <div className="mb-7">

                  <div className="mb-5 inline-flex rounded-2xl bg-[#D9E5D5] p-4 text-[#164E41]">
                    <Store
                      size={28}
                      strokeWidth={1.7}
                    />
                  </div>

                  <h2 className="text-3xl font-semibold tracking-tight text-[#292D29]">
                    Welcome back.
                  </h2>

                  <p className="mt-3 text-sm leading-relaxed text-gray-500">
                    Sign in to your vendor account.
                  </p>

                </div>

                {/* Login error */}
                {error && (
                  <div
                    role="alert"
                    className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    <AlertCircle
                      size={19}
                      className="shrink-0"
                    />

                    <span>{error}</span>
                  </div>
                )}

                <form
                  onSubmit={handleSubmit}
                  className="space-y-5"
                >

                  {/* Email address */}
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-medium text-[#292D29]"
                    >
                      Email address
                    </label>

                    <div className="relative">

                      <Mail
                        size={18}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          setError("");
                        }}
                        placeholder="Enter your registered email"
                        autoComplete="username"
                        maxLength={254}
                        required
                        disabled={submitting}
                        className={inputClass}
                      />

                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label
                      htmlFor="password"
                      className="mb-2 block text-sm font-medium text-[#292D29]"
                    >
                      Password
                    </label>

                    <div className="relative">

                      <LockKeyhole
                        size={18}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        id="password"
                        name="password"
                        type={
                          showPassword
                            ? "text"
                            : "password"
                        }
                        value={password}
                        onChange={(event) => {
                          setPassword(event.target.value);
                          setError("");
                        }}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        maxLength={128}
                        required
                        disabled={submitting}
                        className={`${inputClass} pr-12`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword((previous) =>
                            !previous
                          )
                        }
                        aria-label={
                          showPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        aria-pressed={showPassword}
                        disabled={submitting}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-[#164E41]"
                      >
                        {showPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>

                    </div>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#164E41] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#103D33] disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <LoaderCircle
                          size={18}
                          className="animate-spin"
                        />

                        Signing in...
                      </>
                    ) : (
                      <>
                        Sign in to vendor portal

                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>

                </form>

                {/* Invitation-only notice */}
                <div className="mt-7 border-t border-[#E7E5DC] pt-6">

                  <div className="flex items-start gap-3 rounded-xl bg-[#F7F4EC] p-4">

                    <ShieldCheck
                      size={20}
                      className="shrink-0 text-[#164E41]"
                    />

                    <div>

                      <p className="text-xs font-semibold text-[#164E41]">
                        Invitation-only access
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-gray-500">
                        Vendor accounts are created by
                        the marketplace administrator.
                        Contact the administrator if you
                        have not received an invitation.
                      </p>

                    </div>
                  </div>

                </div>
              </>
            )}

          </div>

          <p className="mt-7 text-center text-xs text-gray-500">
            &copy; {new Date().getFullYear()} Bite Ritual.
            All rights reserved.
          </p>

        </div>

      </section>

    </main>
  );
}