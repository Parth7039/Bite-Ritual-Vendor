"use client";

import { useState } from "react";

import {
  Package,
  Plus,
  Minus,
  Save,
  LoaderCircle,
} from "lucide-react";

import ProductStockBadge from "./ProductStockBadge";

interface ProductInventoryEditorProps {
  stock: number;
  lowStockThreshold: number;
  canUpdate: boolean;
  busy: boolean;

  onSave: (stock: number) => Promise<void>;
}

export default function ProductInventoryEditor({
  stock,
  lowStockThreshold,
  canUpdate,
  busy,
  onSave,
}: ProductInventoryEditorProps) {
  const [quantity, setQuantity] =
    useState(String(stock));

  const [error, setError] =
    useState<string | null>(null);

  const parsedQuantity = Number(quantity);

  const isValid =
    /^\d+$/.test(quantity) &&
    Number.isSafeInteger(parsedQuantity) &&
    parsedQuantity >= 0;

  const hasChanges =
    isValid && parsedQuantity !== stock;

  const disabled = busy || !canUpdate;

  const changeQuantity = (difference: number) => {
    const current = isValid
      ? parsedQuantity
      : stock;

    const next = Math.max(
      0,
      Math.min(
        Number.MAX_SAFE_INTEGER,
        current + difference
      )
    );

    setQuantity(String(next));

    setError(null);
  };

  const saveInventory = async () => {
    setError(null);

    if (!isValid) {
      setError(
        "Enter a valid non-negative whole number."
      );

      return;
    }

    if (!hasChanges || disabled) {
      return;
    }

    await onSave(parsedQuantity);
  };

  return (
    <section className="rounded-2xl border border-[#E7E5DC] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#292D29]">
            Inventory Management
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Manage available product stock.
          </p>
        </div>

        <div className="rounded-xl bg-[#164E41]/10 p-3 text-[#164E41]">
          <Package size={22} />
        </div>
      </div>

      {/* Current inventory */}
      <div className="mt-5 rounded-xl bg-[#F7F4EC]/70 p-4">
        <p className="mb-3 text-xs text-gray-500">
          Current Inventory
        </p>

        <ProductStockBadge
          stock={stock}
          threshold={lowStockThreshold}
        />
      </div>

      {/* Inventory input */}
      <div className="mt-5">
        <label
          htmlFor="product-stock"
          className="mb-2 block text-xs font-medium text-gray-600"
        >
          Available Quantity
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={
              disabled ||
              (isValid && parsedQuantity === 0)
            }
            onClick={() => changeQuantity(-1)}
            aria-label="Decrease stock"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E7E5DC] text-[#164E41] transition hover:bg-[#F7F4EC] disabled:opacity-40"
          >
            <Minus size={19} />
          </button>

          <input
            id="product-stock"
            type="text"
            inputMode="numeric"
            value={quantity}
            disabled={disabled}
            onChange={(event) => {
              setQuantity(event.target.value);
              setError(null);
            }}
            className="h-12 min-w-0 flex-1 rounded-xl border border-[#E7E5DC] bg-white px-3 text-center text-lg font-semibold text-[#292D29] outline-none focus:border-[#164E41] disabled:bg-gray-50"
          />

          <button
            type="button"
            disabled={disabled}
            onClick={() => changeQuantity(1)}
            aria-label="Increase stock"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E7E5DC] text-[#164E41] transition hover:bg-[#F7F4EC] disabled:opacity-40"
          >
            <Plus size={19} />
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-2 text-xs text-red-600"
          >
            {error}
          </p>
        )}

        {!isValid && !error && (
          <p className="mt-2 text-xs text-red-600">
            Stock must be a non-negative whole number.
          </p>
        )}
      </div>

      {/* Quick stock adjustments */}
      {canUpdate && (
        <div className="mt-3 flex flex-wrap gap-2">
          {[-10, 10, 50, 100].map((difference) => (
            <button
              key={difference}
              type="button"
              disabled={busy}
              onClick={() =>
                changeQuantity(difference)
              }
              className="rounded-lg border border-[#E7E5DC] px-3 py-2 text-xs font-medium text-gray-600 transition hover:border-[#164E41] hover:text-[#164E41] disabled:opacity-50"
            >
              {difference > 0 ? "+" : ""}
              {difference}
            </button>
          ))}
        </div>
      )}

      {/* Unsaved inventory change */}
      {hasChanges && (
        <div className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
          Unsaved inventory change: {stock} →{" "}
          {parsedQuantity} units
        </div>
      )}

      {/* Save inventory */}
      <button
        type="button"
        disabled={
          disabled ||
          !isValid ||
          !hasChanges
        }
        onClick={() => void saveInventory()}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#164E41] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#123D33] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? (
          <LoaderCircle
            size={17}
            className="animate-spin"
          />
        ) : (
          <Save size={17} />
        )}

        Save Inventory
      </button>

      {!canUpdate && (
        <p className="mt-3 text-xs text-gray-500">
          Inventory is currently read-only.
        </p>
      )}

      <p className="mt-4 text-[11px] leading-relaxed text-gray-500">
        Products with {lowStockThreshold} units or
        fewer are considered low stock. Setting
        inventory to zero marks the product as out
        of stock.
      </p>
    </section>
  );
}