import type {
  ProductCategory,
  VendorProductDetails,
  CreateVendorProductPayload,
  UpdateVendorProductPayload,
} from "@/types/product";

export interface ProductFormValues {
  name: string;
  sku: string;
  description: string;
  category: ProductCategory | "";
  price: string;
  compareAtPrice: string;
  stock: string;
}

export type ProductFormErrors = Partial<
  Record<keyof ProductFormValues, string>
>;

export const EMPTY_PRODUCT_FORM: ProductFormValues = {
  name: "",
  sku: "",
  description: "",
  category: "",
  price: "",
  compareAtPrice: "",
  stock: "0",
};

// Convert an existing product into editable form values.
export const getProductFormValues = (
  product: VendorProductDetails
): ProductFormValues => ({
  name: product.name,
  sku: product.sku,
  description: product.description,
  category: product.category,
  price: String(product.price),

  compareAtPrice:
    product.compareAtPrice != null
      ? String(product.compareAtPrice)
      : "",

  stock: String(product.stock),
});

// Normalize user input.
export const normalizeProductForm = (
  values: ProductFormValues
): ProductFormValues => ({
  name: values.name.trim(),
  sku: values.sku.trim().toUpperCase(),
  description: values.description.trim(),
  category: values.category,
  price: values.price.trim(),
  compareAtPrice: values.compareAtPrice.trim(),
  stock: values.stock.trim(),
});

// Validate monetary values.
const isValidMoney = (value: string): boolean => {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    return false;
  }

  const amount = Number(value);
  const scaled = amount * 100;

  return (
    Number.isFinite(amount) &&
    amount >= 0 &&
    Number.isSafeInteger(Math.round(scaled)) &&
    Math.abs(scaled - Math.round(scaled)) < 1e-8
  );
};

// Validate product form.
export const validateProductForm = (
  input: ProductFormValues,
  mode: "create" | "edit"
): ProductFormErrors => {
  const values = normalizeProductForm(input);

  const errors: ProductFormErrors = {};

  if (
    values.name.length < 2 ||
    values.name.length > 200
  ) {
    errors.name =
      "Product name must contain 2–200 characters.";
  }

  if (
    values.sku.length < 2 ||
    values.sku.length > 80 ||
    !/^[A-Z0-9_-]+$/.test(values.sku)
  ) {
    errors.sku =
      "Enter a valid SKU containing 2–80 letters, numbers, hyphens or underscores.";
  }

  if (
    values.description.length < 1 ||
    values.description.length > 10000
  ) {
    errors.description =
      "Description must contain 1–10,000 characters.";
  }

  if (
    ![
      "toothpaste",
      "toothbrush",
      "tongue-care",
      "bundles",
    ].includes(values.category)
  ) {
    errors.category = "Select a product category.";
  }

  if (!isValidMoney(values.price)) {
    errors.price =
      "Enter a valid non-negative price with up to two decimal places.";
  }

  if (values.compareAtPrice !== "") {
    if (!isValidMoney(values.compareAtPrice)) {
      errors.compareAtPrice =
        "Enter a valid comparison price.";
    } else if (
      !errors.price &&
      Number(values.compareAtPrice) <=
        Number(values.price)
    ) {
      errors.compareAtPrice =
        "Comparison price must be greater than selling price.";
    }
  }

  // Inventory is managed separately when editing.
  if (mode === "create") {
    const stock = Number(values.stock);

    if (
      !/^\d+$/.test(values.stock) ||
      !Number.isSafeInteger(stock) ||
      stock < 0
    ) {
      errors.stock =
        "Stock must be a non-negative whole number.";
    }
  }

  return errors;
};

// Generate product creation payload.
export const buildCreateProductPayload = (
  input: ProductFormValues
): CreateVendorProductPayload => {
  const values = normalizeProductForm(input);

  return {
    name: values.name,
    sku: values.sku,
    description: values.description,
    category: values.category as ProductCategory,
    price: Number(values.price),

    ...(values.compareAtPrice !== ""
      ? {
          compareAtPrice: Number(
            values.compareAtPrice
          ),
        }
      : {}),

    stock: Number(values.stock),
  };
};

// Generate a PATCH payload containing
// only changed product fields.
export const buildUpdateProductPayload = (
  input: ProductFormValues,
  product: VendorProductDetails
): UpdateVendorProductPayload => {
  const values = normalizeProductForm(input);

  const payload: UpdateVendorProductPayload = {
    version: product.__v,
  };

  if (values.name !== product.name) {
    payload.name = values.name;
  }

  if (values.sku !== product.sku) {
    payload.sku = values.sku;
  }

  if (values.description !== product.description) {
    payload.description = values.description;
  }

  if (values.category !== product.category) {
    payload.category =
      values.category as ProductCategory;
  }

  const price = Number(values.price);

  if (price !== product.price) {
    payload.price = price;
  }

  const comparisonPrice =
    values.compareAtPrice === ""
      ? null
      : Number(values.compareAtPrice);

  if (
    comparisonPrice !==
    (product.compareAtPrice ?? null)
  ) {
    payload.compareAtPrice = comparisonPrice;
  }

  return payload;
};

// Determine whether product content changes
// would require administrative reapproval.
export const hasProductContentChanges = (
  input: ProductFormValues,
  product: VendorProductDetails
): boolean => {
  const values = normalizeProductForm(input);

  return (
    values.name !== product.name ||
    values.sku !== product.sku ||
    values.description !== product.description ||
    values.category !== product.category
  );
};