import {
  FileText,
  Clock3,
  CheckCircle2,
  Globe,
  ShieldAlert,
  XCircle,
  Archive,
  RotateCcw,
  LoaderCircle,
} from "lucide-react";

import type {
  VendorProductDetailsResponse,
} from "@/types/product";

import {
  formatProductDate,
} from "@/utils/product";

import ProductStatusBadge from "./ProductStatusBadge";

interface ProductLifecycleProps {
  data: VendorProductDetailsResponse;
  busy: boolean;

  onReturnToDraft: () => Promise<void>;
  onArchive: () => Promise<void>;
}

export default function ProductLifecycle({
  data,
  busy,
  onReturnToDraft,
  onArchive,
}: ProductLifecycleProps) {
  const {
    product,
    permissions,
    lifecycle,
  } = data;

  const timeline = [
    {
      label: "Product Created",
      description:
        "Product draft added to your catalogue.",
      date: product.createdAt,
      completed: true,
      icon: FileText,
    },
    {
      label: "Submitted for Review",
      description:
        "Product submitted for administrator approval.",
      date: product.submittedAt,
      completed: Boolean(product.submittedAt),
      icon: Clock3,
    },
    {
      label:
        product.approvalStatus === "rejected"
          ? "Product Rejected"
          : "Administrative Approval",

      description:
        product.approvalStatus === "rejected"
          ? "Changes are required before resubmission."
          : "Product content approved by an administrator.",

      date: product.reviewedAt,

      completed: lifecycle.isApproved,

      rejected:
        product.approvalStatus === "rejected",

      icon:
        product.approvalStatus === "rejected"
          ? XCircle
          : CheckCircle2,
    },
    {
      label: "Product Publication",
      description:
        "Approved product marked as published.",
      date: product.publishedAt,
      completed: lifecycle.isPublished,
      icon: Globe,
    },
  ];

  const handleReturnToDraft = async () => {
    if (
      busy ||
      !permissions.canReturnToDraft
    ) {
      return;
    }

    const confirmed = window.confirm(
      "Return this product to draft? The product will be unpublished and will require administrative approval again."
    );

    if (confirmed) {
      await onReturnToDraft();
    }
  };

  const handleArchive = async () => {
    if (
      busy ||
      !permissions.canArchiveProduct
    ) {
      return;
    }

    const confirmed = window.confirm(
      "Archive this product? It will be removed from your active catalogue and unpublished. Restoration is not currently available."
    );

    if (confirmed) {
      await onArchive();
    }
  };

  return (
    <section className="space-y-5 rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm sm:p-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-[#292D29]">
          Product Lifecycle
        </h2>

        <p className="mt-1 text-xs text-gray-500">
          Approval, publication and product management.
        </p>

        <ProductStatusBadge
          status={product.approvalStatus}
          isActive={product.isActive}
          isArchived={product.isArchived}
          isAdminRestricted={
            product.isAdminRestricted
          }
          showPublication
          className="mt-4"
        />
      </div>

      {/* Administrative restriction */}
      {lifecycle.isRestricted && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-800">
            <ShieldAlert size={18} />

            Product Restricted
          </div>

          <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed text-red-700">
            {product.restrictionReason ||
              "This product has been restricted by an administrator."}
          </p>

          {product.restrictedAt && (
            <p className="mt-3 text-[11px] text-red-600">
              Restricted on{" "}
              {formatProductDate(
                product.restrictedAt,
                true
              )}
            </p>
          )}
        </div>
      )}

      {/* Product rejection */}
      {product.approvalStatus === "rejected" && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-800">
            <XCircle size={18} />

            Administrative Feedback
          </div>

          <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed text-red-700">
            {product.rejectionReason ||
              "The product requires changes before approval."}
          </p>
        </div>
      )}

      {/* Archived product information */}
      {lifecycle.isArchived && (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Archive size={17} />

            Archived Product
          </div>

          <p className="mt-2 text-xs leading-relaxed text-gray-500">
            This product has been removed from the
            active catalogue.
          </p>

          {product.archivedAt && (
            <p className="mt-2 text-xs text-gray-500">
              Archived on{" "}
              {formatProductDate(product.archivedAt)}
            </p>
          )}
        </div>
      )}

      {/* Lifecycle timeline */}
      <div className="border-t border-[#E7E5DC] pt-5">
        <h3 className="mb-5 text-sm font-semibold text-[#292D29]">
          Product Milestones
        </h3>

        <div className="space-y-0">
          {timeline.map((step, index) => {
            const Icon = step.icon;

            return (
              <div
                key={step.label}
                className="relative flex gap-3 pb-6 last:pb-0"
              >
                {index < timeline.length - 1 && (
                  <div className="absolute bottom-0 left-[17px] top-9 w-px bg-[#E7E5DC]" />
                )}

                <div
                  className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    step.rejected
                      ? "bg-red-100 text-red-600"
                      : step.completed
                        ? "bg-[#164E41] text-white"
                        : "bg-[#F7F4EC] text-gray-400"
                  }`}
                >
                  <Icon size={17} />
                </div>

                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-sm font-medium text-[#292D29]">
                    {step.label}
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-gray-500">
                    {step.description}
                  </p>

                  {step.date && (
                    <p className="mt-2 text-[11px] text-gray-400">
                      {formatProductDate(step.date, true)}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Return to draft action */}
      {permissions.canReturnToDraft && (
        <div className="border-t border-[#E7E5DC] pt-5">
          <h3 className="text-sm font-semibold text-[#292D29]">
            Modify Product Content
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-gray-500">
            Return the product to draft to modify
            its content or images. Administrative
            reapproval will be required.
          </p>

          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void handleReturnToDraft()
            }
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 transition hover:bg-amber-100 disabled:opacity-50"
          >
            {busy ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <RotateCcw size={17} />
            )}

            Return to Draft
          </button>
        </div>
      )}

      {/* Archive action */}
      {permissions.canArchiveProduct && (
        <div className="border-t border-[#E7E5DC] pt-5">
          <h3 className="text-sm font-semibold text-red-700">
            Archive Product
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-gray-500">
            Remove this product from your active
            catalogue while preserving its stored
            information and historical references.
          </p>

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleArchive()}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
          >
            <Archive size={17} />

            Archive Product
          </button>
        </div>
      )}
    </section>
  );
}