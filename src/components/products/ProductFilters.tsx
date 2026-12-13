"use client";

import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
  X,
} from "lucide-react";

import { useState } from "react";

import type {
  VendorProductFilters,
} from "@/types/product";

import {
  DEFAULT_PRODUCT_FILTERS,
  hasActiveProductFilters,
} from "@/utils/product";

interface ProductFiltersProps {
  filters: Required<VendorProductFilters>;

  onChange: (
    filters: Required<VendorProductFilters>
  ) => void;

  disabled?: boolean;

  totalItems?: number;
}

interface FilterOption {
  label: string;
  value: string;
}

interface FilterSelectProps {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
  disabled,
}: FilterSelectProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-medium text-gray-600">
        {label}
      </span>

      <div className="relative">
        <select
          value={value}
          disabled={disabled}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="w-full appearance-none rounded-xl border border-[#E7E5DC] bg-white px-3 py-3 pr-9 text-sm text-[#292D29] outline-none transition focus:border-[#164E41] disabled:cursor-not-allowed disabled:bg-gray-50"
        >
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
      </div>
    </label>
  );
}

const statusOptions = [
  { label: "All Products", value: "all" },
  { label: "Draft", value: "draft" },
  {
    label: "Pending Review",
    value: "pending_review",
  },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
] as const;

const categoryOptions: FilterOption[] = [
  { label: "All Categories", value: "all" },
  { label: "Toothpaste", value: "toothpaste" },
  { label: "Toothbrushes", value: "toothbrush" },
  { label: "Tongue Care", value: "tongue-care" },
  { label: "Bundles", value: "bundles" },
];

const inventoryOptions: FilterOption[] = [
  { label: "All Inventory", value: "all" },
  { label: "In Stock", value: "in_stock" },
  { label: "Low Stock", value: "low_stock" },
  { label: "Out of Stock", value: "out_of_stock" },
];

const publicationOptions: FilterOption[] = [
  { label: "All Listings", value: "all" },
  { label: "Published", value: "published" },
  { label: "Unpublished", value: "unpublished" },
];

const archiveOptions: FilterOption[] = [
  { label: "Exclude Archived", value: "exclude" },
  { label: "Include Archived", value: "include" },
  { label: "Archived Only", value: "only" },
];

const sortOptions: FilterOption[] = [
  { label: "Newest First", value: "newest" },
  { label: "Oldest First", value: "oldest" },
  { label: "Name: A–Z", value: "name_asc" },
  { label: "Name: Z–A", value: "name_desc" },
  { label: "Price: Low to High", value: "price_low" },
  { label: "Price: High to Low", value: "price_high" },
  { label: "Stock: Low to High", value: "stock_low" },
  { label: "Stock: High to Low", value: "stock_high" },
  {
    label: "Recently Updated",
    value: "recently_updated",
  },
];

export default function ProductFilters({
  filters,
  onChange,
  disabled = false,
  totalItems,
}: ProductFiltersProps) {
  const [showAdvanced, setShowAdvanced] =
    useState(false);

  const hasFilters =
    hasActiveProductFilters(filters);

  const activeAdvancedCount = [
    filters.category !== "all",
    filters.stock !== "all",
    filters.publication !== "all",
    filters.archived !== "exclude",
    filters.sort !== "newest",
  ].filter(Boolean).length;

  // Reset pagination when filters change.
  const updateFilter = <
    K extends keyof VendorProductFilters,
  >(
    key: K,
    value: Required<VendorProductFilters>[K]
  ) => {
    onChange({
      ...filters,
      [key]: value,
      page: 1,
    });
  };

  const resetFilters = () => {
    onChange({
      ...DEFAULT_PRODUCT_FILTERS,
      limit: filters.limit,
    });
  };

  return (
    <section className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm sm:p-6">
      {/* Search and filter controls */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            size={19}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            aria-label="Search products by name or SKU"
            value={filters.search}
            disabled={disabled}
            maxLength={100}
            placeholder="Search products by name or SKU..."
            onChange={(event) =>
              updateFilter(
                "search",
                event.target.value
              )
            }
            className="w-full rounded-xl border border-[#E7E5DC] bg-[#F7F4EC]/40 py-3 pl-12 pr-11 text-sm text-[#292D29] outline-none transition placeholder:text-gray-400 focus:border-[#164E41] disabled:cursor-not-allowed"
          />

          {filters.search && (
            <button
              type="button"
              aria-label="Clear product search"
              disabled={disabled}
              onClick={() =>
                updateFilter("search", "")
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 hover:text-[#292D29]"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <button
          type="button"
          disabled={disabled}
          aria-expanded={showAdvanced}
          onClick={() =>
            setShowAdvanced((current) => !current)
          }
          className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
            showAdvanced
              ? "border-[#164E41] bg-[#164E41]/5 text-[#164E41]"
              : "border-[#E7E5DC] bg-white text-[#292D29] hover:border-[#164E41]"
          }`}
        >
          <SlidersHorizontal size={17} />

          Filters

          {activeAdvancedCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#164E41] px-1 text-[10px] text-white">
              {activeAdvancedCount}
            </span>
          )}

          <ChevronDown
            size={15}
            className={`transition-transform ${
              showAdvanced ? "rotate-180" : ""
            }`}
          />
        </button>

        {hasFilters && (
          <button
            type="button"
            disabled={disabled}
            onClick={resetFilters}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7E5DC] px-4 py-3 text-sm text-gray-600 transition hover:bg-[#F7F4EC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw size={16} />

            Reset
          </button>
        )}
      </div>

      {/* Approval status filters */}
      <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
        {statusOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            aria-pressed={
              filters.status === option.value
            }
            onClick={() =>
              updateFilter("status", option.value)
            }
            className={`shrink-0 whitespace-nowrap rounded-lg px-4 py-2.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
              filters.status === option.value
                ? "bg-[#164E41] text-white"
                : "bg-[#F7F4EC] text-gray-600 hover:bg-[#D9E5D5]/60 hover:text-[#164E41]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Advanced filters */}
      {showAdvanced && (
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#E7E5DC] pt-5 sm:grid-cols-2 lg:grid-cols-3">
          <FilterSelect
            label="Category"
            value={filters.category}
            options={categoryOptions}
            disabled={disabled}
            onChange={(value) =>
              updateFilter(
                "category",
                value as Required<VendorProductFilters>["category"]
              )
            }
          />

          <FilterSelect
            label="Inventory Status"
            value={filters.stock}
            options={inventoryOptions}
            disabled={disabled}
            onChange={(value) =>
              updateFilter(
                "stock",
                value as Required<VendorProductFilters>["stock"]
              )
            }
          />

          <FilterSelect
            label="Publication Status"
            value={filters.publication}
            options={publicationOptions}
            disabled={disabled}
            onChange={(value) =>
              updateFilter(
                "publication",
                value as Required<VendorProductFilters>["publication"]
              )
            }
          />

          <FilterSelect
            label="Archived Products"
            value={filters.archived}
            options={archiveOptions}
            disabled={disabled}
            onChange={(value) =>
              updateFilter(
                "archived",
                value as Required<VendorProductFilters>["archived"]
              )
            }
          />

          <FilterSelect
            label="Sort By"
            value={filters.sort}
            options={sortOptions}
            disabled={disabled}
            onChange={(value) =>
              updateFilter(
                "sort",
                value as Required<VendorProductFilters>["sort"]
              )
            }
          />

          <FilterSelect
            label="Products Per Page"
            value={String(filters.limit)}
            options={[
              { label: "5 Products", value: "5" },
              { label: "10 Products", value: "10" },
              { label: "20 Products", value: "20" },
              { label: "50 Products", value: "50" },
            ]}
            disabled={disabled}
            onChange={(value) =>
              updateFilter("limit", Number(value))
            }
          />
        </div>
      )}

      {/* Matching result count */}
      {totalItems !== undefined && (
        <div className="mt-4 border-t border-[#E7E5DC] pt-4">
          <p className="text-xs text-gray-500">
            <span className="font-semibold text-[#292D29]">
              {totalItems.toLocaleString("en-IN")}
            </span>{" "}
            matching {totalItems === 1 ? "product" : "products"}
          </p>
        </div>
      )}
    </section>
  );
}