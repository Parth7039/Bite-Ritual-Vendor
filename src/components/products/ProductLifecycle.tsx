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
  Send,
EyeOff,
AlertCircle,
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

  onSubmitForReview: () => Promise<void>;
  onPublish: () => Promise<void>;
  onUnpublish: () => Promise<void>;

  onReturnToDraft: () => Promise<void>;
  onArchive: () => Promise<void>;
}
export default function ProductLifecycle({
  data,
  busy,

  onSubmitForReview,
  onPublish,
  onUnpublish,

  onReturnToDraft,
  onArchive,
}: ProductLifecycleProps) {
  const {
    product,
    permissions,
    lifecycle,
    readiness,
    publication,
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

  // Submit product for administrative review.
const handleSubmitForReview = async () => {
  if (
    busy ||
    !permissions.canSubmitForReview
  ) {
    return;
  }

  const confirmed = window.confirm(
    "Submit this product for administrative review? Product editing will be restricted while approval is pending."
  );

  if (confirmed) {
    await onSubmitForReview();
  }
};

// Publish an approved product.
const handlePublish = async () => {
  if (
    busy ||
    !permissions.canPublish
  ) {
    return;
  }

  const confirmed = window.confirm(
    "Publish this approved product?"
  );

  if (confirmed) {
    await onPublish();
  }
};

// Unpublish a published product.
const handleUnpublish = async () => {
  if (
    busy ||
    !permissions.canUnpublish
  ) {
    return;
  }

  const confirmed = window.confirm(
    "Unpublish this product? Its administrative approval will remain unchanged."
  );

  if (confirmed) {
    await onUnpublish();
  }
};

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

      {/* Product submission action */}
{lifecycle.isEditableStatus &&
  !lifecycle.isArchived &&
  !lifecycle.isRestricted &&
  !lifecycle.isPublished && (
    <div className="border-t border-[#E7E5DC] pt-5">

      <h3 className="text-sm font-semibold text-[#292D29]">
        Administrative Review
      </h3>

      <p className="mt-2 text-xs leading-relaxed text-gray-500">
        Submit your product details and images
        for administrative verification.
        Approval is required before publication.
      </p>

      {/* Missing product requirements */}
      {readiness?.isReady === false && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">

          <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
            <AlertCircle size={17} />
            Complete product requirements
          </div>

          <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-amber-700">
            {readiness.issues.map((issue, index) => (
              <li key={`${issue.field}-${index}`}>
                {issue.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Vendor selling restriction */}
      {!permissions.canSell && (
        <p className="mt-3 text-xs text-amber-700">
          Your vendor account is not currently
          eligible to submit products.
        </p>
      )}

      <button
        type="button"
        disabled={
          busy ||
          !permissions.canSubmitForReview
        }
        onClick={() =>
          void handleSubmitForReview()
        }
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#164E41] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#123D33] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? (
          <LoaderCircle
            size={17}
            className="animate-spin"
          />
        ) : (
          <Send size={17} />
        )}

        {product.approvalStatus === "rejected"
          ? "Resubmit for Review"
          : "Submit for Review"}
      </button>

    </div>
)}

{/* Pending administrative review */}
{lifecycle.isPendingReview &&
  !lifecycle.isArchived &&
  !lifecycle.isRestricted && (
    <div className="border-t border-[#E7E5DC] pt-5">

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">

        <div className="flex items-center gap-2 text-sm font-semibold text-amber-800">
          <Clock3 size={18} />

          Awaiting Administrative Approval
        </div>

        <p className="mt-2 text-xs leading-relaxed text-amber-700">
          Your product has been submitted successfully.
          You will be able to publish it after
          administrative approval.
        </p>

      </div>

    </div>
)}

{/* Publish approved product */}
{lifecycle.isApproved &&
  !lifecycle.isPublished &&
  !lifecycle.isArchived &&
  !lifecycle.isRestricted && (
    <div className="border-t border-[#E7E5DC] pt-5">

      <h3 className="flex items-center gap-2 text-sm font-semibold text-[#164E41]">
        <Globe size={18} />

        Product Publication
      </h3>

      <p className="mt-2 text-xs leading-relaxed text-gray-500">
        Your product has received administrative
        approval. You can publish it when all
        publication requirements are satisfied.
      </p>

      {/* Publication restrictions */}
      {!permissions.canPublish &&
        (publication?.restrictions ?? []).length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">

            <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
              <AlertCircle size={17} />

              Publication requirements
            </div>

            <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-amber-700">
              {publication.restrictions.map(
                (restriction, index) => (
                  <li
                    key={`${restriction.code}-${index}`}
                  >
                    {restriction.message}
                  </li>
                )
              )}
            </ul>

          </div>
        )}

      <button
        type="button"
        disabled={
          busy ||
          !permissions.canPublish
        }
        onClick={() => void handlePublish()}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#164E41] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#123D33] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? (
          <LoaderCircle
            size={17}
            className="animate-spin"
          />
        ) : (
          <Globe size={17} />
        )}

        Publish Product
      </button>

    </div>
)}

{/* Unpublish product */}
{lifecycle.isPublished && (
  <div className="border-t border-[#E7E5DC] pt-5">

    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">

      <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
        <CheckCircle2 size={18} />

        Product Published
      </div>

      <p className="mt-2 text-xs leading-relaxed text-emerald-700">
        This product is currently marked as published.
        You can withdraw it without losing its
        administrative approval.
      </p>

    </div>

    <button
      type="button"
      disabled={
        busy ||
        !permissions.canUnpublish
      }
      onClick={() => void handleUnpublish()}
      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {busy ? (
        <LoaderCircle
          size={17}
          className="animate-spin"
        />
      ) : (
        <EyeOff size={17} />
      )}

      Unpublish Product
    </button>

  </div>
)}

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