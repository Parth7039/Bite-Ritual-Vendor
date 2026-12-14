"use client";

import {
  useEffect,
  useState,
  useRef,
} from "react";

import type {
  FormEvent,
} from "react";

import {
  Save,
  LoaderCircle,
  ImagePlus,
  Trash2,
  AlertCircle,
  AlertTriangle,
  Package,
  IndianRupee,
  FileText,
} from "lucide-react";

import type {
  VendorProductDetails,
} from "@/types/product";

import {
  EMPTY_PRODUCT_FORM,
  getProductFormValues,
  normalizeProductForm,
  validateProductForm,
  hasProductContentChanges,
  buildUpdateProductPayload,
} from "@/utils/productForm";

import type {
  ProductFormValues,
  ProductFormErrors,
} from "@/utils/productForm";

import {
  PRODUCT_CATEGORY_LABELS,
  formatProductPrice,
  getProductDiscountPercentage,
} from "@/utils/product";

import {
  validateProductImage,
  getVendorProductFieldErrors,
  getVendorProductErrorMessage,
  MAX_PRODUCT_IMAGES,
} from "@/services/productService";

interface ProductFormProps {
  mode: "create" | "edit";

  product?: VendorProductDetails;

  busy?: boolean;

  disabled?: boolean;

  submitLabel?: string;

  onSubmit: (
    values: ProductFormValues,
    images: File[]
  ) => Promise<void>;

  onCancel: () => void;
}

const sectionClass =
  "rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm sm:p-6";

const inputClass =
  "w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#292D29] outline-none transition focus:border-[#164E41] disabled:cursor-not-allowed disabled:bg-gray-50";

interface FieldProps {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

function Field({
  label,
  error,
  required,
  children,
}: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[#292D29]">
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </span>

      {children}

      {error && (
        <span
          role="alert"
          className="mt-2 block text-xs text-red-600"
        >
          {error}
        </span>
      )}
    </label>
  );
}

export default function ProductForm({
  mode,
  product,
  busy = false,
  disabled = false,
  submitLabel,
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const initialValues = product
    ? getProductFormValues(product)
    : EMPTY_PRODUCT_FORM;

  const [values, setValues] =
    useState<ProductFormValues>({
      ...initialValues,
    });

  const [errors, setErrors] =
    useState<ProductFormErrors>({});

  const [formError, setFormError] =
    useState<string | null>(null);

  const [imageError, setImageError] =
    useState<string | null>(null);

  const [images, setImages] =
    useState<File[]>([]);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const submitLock = useRef(false);

  const isBusy = busy || isSubmitting;

  const isDisabled = disabled || isBusy;

  const hasChanges =
    mode === "edit" && product
      ? Object.keys(
          buildUpdateProductPayload(values, product)
        ).length > 1
      : JSON.stringify(
          normalizeProductForm(values)
        ) !==
          JSON.stringify(
            normalizeProductForm(initialValues)
          ) || images.length > 0;

  const requiresReapproval =
    mode === "edit" &&
    product?.approvalStatus === "approved" &&
    hasProductContentChanges(values, product);

  const discount =
    getProductDiscountPercentage(
      Number(values.price),
      values.compareAtPrice === ""
        ? null
        : Number(values.compareAtPrice)
    );

  // Warn before refreshing or closing the browser
  // when there are unsaved product changes.
  useEffect(() => {
    if (!hasChanges && !isBusy) {
      return;
    }

    const handleBeforeUnload = (
      event: BeforeUnloadEvent
    ) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener(
      "beforeunload",
      handleBeforeUnload
    );

    return () => {
      window.removeEventListener(
        "beforeunload",
        handleBeforeUnload
      );
    };
  }, [hasChanges, isBusy]);

  const updateField = <
    K extends keyof ProductFormValues,
  >(
    field: K,
    value: ProductFormValues[K]
  ) => {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));

    setFormError(null);
  };

  const getFieldClass = (
    field: keyof ProductFormValues
  ) =>
    `${inputClass} ${
      errors[field]
        ? "border-red-300"
        : "border-[#E7E5DC]"
    }`;

  // Select optional images during creation.
  const handleImageSelection = (
    fileList: FileList | null
  ) => {
    if (!fileList || isDisabled) {
      return;
    }

    setImageError(null);

    const selectedFiles = Array.from(fileList);

    if (
      images.length + selectedFiles.length >
      MAX_PRODUCT_IMAGES
    ) {
      setImageError(
        "You can select a maximum of five product images."
      );

      return;
    }

    for (const file of selectedFiles) {
      const validationError =
        validateProductImage(file);

      if (validationError) {
        setImageError(
          `${file.name}: ${validationError}`
        );

        return;
      }
    }

    setImages((current) => [
      ...current,
      ...selectedFiles,
    ]);
  };

  const removeSelectedImage = (
    index: number
  ) => {
    setImages((current) =>
      current.filter(
        (_, imageIndex) => imageIndex !== index
      )
    );

    setImageError(null);
  };

  const handleCancel = () => {
    if (isBusy) {
      return;
    }

    if (
      hasChanges &&
      !window.confirm(
        "Discard your unsaved product changes?"
      )
    ) {
      return;
    }

    onCancel();
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      isDisabled ||
      submitLock.current
    ) {
      return;
    }

    setFormError(null);

    const validationErrors =
      validateProductForm(values, mode);

    setErrors(validationErrors);

    if (
      Object.keys(validationErrors).length > 0
    ) {
      setFormError(
        "Please correct the highlighted fields."
      );

      return;
    }

    if (mode === "edit" && !hasChanges) {
      setFormError(
        "No product changes were detected."
      );

      return;
    }

    if (requiresReapproval) {
      const confirmed = window.confirm(
        "These content changes will return the approved product to draft and unpublish it. Continue?"
      );

      if (!confirmed) {
        return;
      }
    }

    submitLock.current = true;

    setIsSubmitting(true);

    try {
      await onSubmit(
        normalizeProductForm(values),
        images
      );

    } catch (error) {
      const backendErrors =
        getVendorProductFieldErrors(error);

      setErrors((current) => ({
        ...current,
        ...backendErrors,
      }));

      setFormError(
        getVendorProductErrorMessage(error)
      );

    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <form
      noValidate
      onSubmit={(event) =>
        void handleSubmit(event)
      }
      className="space-y-6"
    >
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle
            size={20}
            className="shrink-0"
          />

          {formError}
        </div>
      )}

      {requiresReapproval && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle
            size={22}
            className="shrink-0 text-amber-700"
          />

          <div>
            <h3 className="text-sm font-semibold text-amber-900">
              Administrative Reapproval Required
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-amber-800">
              Saving these content changes will
              return the approved product to draft
              and remove its publication status.
            </p>
          </div>
        </div>
      )}

      {/* Basic product information */}
      <section className={sectionClass}>
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-[#164E41]/10 p-3 text-[#164E41]">
            <FileText size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#292D29]">
              Basic Information
            </h2>

            <p className="text-xs text-gray-500">
              Provide your product details.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <Field
            label="Product Name"
            required
            error={errors.name}
          >
            <input
              value={values.name}
              disabled={isDisabled}
              maxLength={200}
              aria-invalid={Boolean(errors.name)}
              placeholder="e.g. Premium Bamboo Toothbrush"
              className={getFieldClass("name")}
              onChange={(event) =>
                updateField(
                  "name",
                  event.target.value
                )
              }
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Product SKU"
              required
              error={errors.sku}
            >
              <input
                value={values.sku}
                disabled={isDisabled}
                maxLength={80}
                aria-invalid={Boolean(errors.sku)}
                placeholder="e.g. BT-001"
                className={getFieldClass("sku")}
                onChange={(event) =>
                  updateField(
                    "sku",
                    event.target.value.toUpperCase()
                  )
                }
              />

              <span className="mt-2 block text-[11px] text-gray-500">
                Must be unique within your catalogue.
              </span>
            </Field>

            <Field
              label="Product Category"
              required
              error={errors.category}
            >
              <select
                value={values.category}
                disabled={isDisabled}
                aria-invalid={Boolean(errors.category)}
                className={getFieldClass("category")}
                onChange={(event) =>
                  updateField(
                    "category",
                    event.target.value as ProductFormValues["category"]
                  )
                }
              >
                <option value="">
                  Select category
                </option>

                {Object.entries(
                  PRODUCT_CATEGORY_LABELS
                ).map(([value, label]) => (
                  <option
                    key={value}
                    value={value}
                  >
                    {label}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field
            label="Product Description"
            required
            error={errors.description}
          >
            <textarea
              value={values.description}
              disabled={isDisabled}
              rows={7}
              maxLength={10000}
              aria-invalid={Boolean(errors.description)}
              placeholder="Describe your product, features and benefits..."
              className={`${getFieldClass("description")} resize-y`}
              onChange={(event) =>
                updateField(
                  "description",
                  event.target.value
                )
              }
            />

            <span className="mt-1 block text-right text-xs text-gray-400">
              {values.description.length}/10000
            </span>
          </Field>
        </div>
      </section>

      {/* Pricing */}
      <section className={sectionClass}>
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-[#164E41]/10 p-3 text-[#164E41]">
            <IndianRupee size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#292D29]">
              Product Pricing
            </h2>

            <p className="text-xs text-gray-500">
              Configure prices in Indian Rupees.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Selling Price (₹)"
            required
            error={errors.price}
          >
            <input
              type="text"
              inputMode="decimal"
              value={values.price}
              disabled={isDisabled}
              aria-invalid={Boolean(errors.price)}
              placeholder="149.00"
              className={getFieldClass("price")}
              onChange={(event) =>
                updateField(
                  "price",
                  event.target.value
                )
              }
            />
          </Field>

          <Field
            label="Comparison Price (₹)"
            error={errors.compareAtPrice}
          >
            <input
              type="text"
              inputMode="decimal"
              value={values.compareAtPrice}
              disabled={isDisabled}
              aria-invalid={Boolean(errors.compareAtPrice)}
              placeholder="199.00"
              className={getFieldClass("compareAtPrice")}
              onChange={(event) =>
                updateField(
                  "compareAtPrice",
                  event.target.value
                )
              }
            />

            <span className="mt-2 block text-[11px] text-gray-500">
              Optional original price before discount.
            </span>
          </Field>
        </div>

        {values.price !== "" &&
          discount > 0 && (
            <div className="mt-5 rounded-xl border border-[#D9E5D5] bg-[#164E41]/5 p-4">
              <p className="text-xs font-medium text-[#164E41]">
                Pricing Preview
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="text-2xl font-semibold text-[#164E41]">
                  {formatProductPrice(
                    Number(values.price)
                  )}
                </span>

                <span className="text-sm text-gray-400 line-through">
                  {formatProductPrice(
                    Number(values.compareAtPrice)
                  )}
                </span>

                <span className="rounded-full bg-[#D9E5D5] px-3 py-1 text-xs font-medium text-[#164E41]">
                  {discount}% OFF
                </span>
              </div>
            </div>
          )}
      </section>

      {/* Initial inventory — creation only */}
      {mode === "create" && (
        <section className={sectionClass}>
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-[#164E41]/10 p-3 text-[#164E41]">
              <Package size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-[#292D29]">
                Initial Inventory
              </h2>

              <p className="text-xs text-gray-500">
                Set the initial available stock.
              </p>
            </div>
          </div>

          <Field
            label="Stock Quantity"
            required
            error={errors.stock}
          >
            <input
              type="text"
              inputMode="numeric"
              value={values.stock}
              disabled={isDisabled}
              aria-invalid={Boolean(errors.stock)}
              placeholder="0"
              className={getFieldClass("stock")}
              onChange={(event) =>
                updateField(
                  "stock",
                  event.target.value
                )
              }
            />
          </Field>
        </section>
      )}

      {/* Optional images — creation only */}
      {mode === "create" && (
        <section className={sectionClass}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#292D29]">
                Product Images
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Optional. You can add images later.
              </p>
            </div>

            <span className="text-xs font-medium text-[#164E41]">
              {images.length}/5
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={isDisabled}
            className="hidden"
            onChange={(event) => {
              handleImageSelection(
                event.target.files
              );

              event.target.value = "";
            }}
          />

          <button
            type="button"
            disabled={
              isDisabled ||
              images.length >= MAX_PRODUCT_IMAGES
            }
            onClick={() =>
              fileInputRef.current?.click()
            }
            className="mt-5 flex w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#D9E5D5] bg-[#F7F4EC]/50 p-8 text-[#164E41] transition hover:border-[#164E41] disabled:opacity-50"
          >
            <ImagePlus size={32} />

            <span className="text-sm font-medium">
              Select Product Images
            </span>

            <span className="text-xs text-gray-500">
              JPEG, PNG or WebP · Maximum 5 MB each
            </span>
          </button>

          <div className="mt-4 space-y-2">
            {images.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="flex items-center gap-3 rounded-xl border border-[#E7E5DC] p-3"
              >
                <ImagePlus
                  size={20}
                  className="shrink-0 text-[#164E41]"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#292D29]">
                    {file.name}
                  </p>

                  <p className="text-xs text-gray-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isDisabled}
                  aria-label={`Remove ${file.name}`}
                  onClick={() =>
                    removeSelectedImage(index)
                  }
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>

          {imageError && (
            <p
              role="alert"
              className="mt-3 text-xs text-red-600"
            >
              {imageError}
            </p>
          )}
        </section>
      )}

      {mode === "edit" && (
        <div className="rounded-xl border border-[#E7E5DC] bg-[#F7F4EC] p-4 text-xs leading-relaxed text-gray-600">
          Product images and inventory can be
          managed separately from the Product
          Details page.
        </div>
      )}

      {/* Form actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E7E5DC] bg-white p-5">
        <p className="text-xs text-gray-500">
          {hasChanges
            ? "You have unsaved changes."
            : "No unsaved changes."}
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isBusy}
            onClick={handleCancel}
            className="rounded-xl border border-[#E7E5DC] px-5 py-3 text-sm text-gray-600 hover:bg-[#F7F4EC] disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              isDisabled ||
              (mode === "edit" && !hasChanges)
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#164E41] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#123D33] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isBusy ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Save size={17} />
            )}

            {submitLabel ||
              (mode === "create"
                ? "Create Product Draft"
                : "Save Changes")}
          </button>
        </div>
      </div>
    </form>
  );
}