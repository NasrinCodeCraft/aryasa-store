
"use client"

import { addToCart } from "@lib/data/cart"
import { useIntersection } from "@lib/hooks/use-in-view"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@modules/common/components/ui"
import OptionSelect from "@modules/products/components/product-actions/option-select"
import { isEqual } from "lodash"
import {
  useParams,
  usePathname,
  useSearchParams,
  useRouter,
} from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"

import ProductPrice from "../product-price"
import MobileActions from "./mobile-actions"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
}

type ProductMetadata = {
  unit_label?: string
  quantity_min?: number
  quantity_max?: number
  quantity_step?: number
  quantity_precision?: number
}

const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce(
    (acc: Record<string, string>, varopt) => {
      if (varopt.option_id) {
        acc[varopt.option_id] = varopt.value
      }

      return acc
    },
    {}
  )
}

const getValidNumber = (value: unknown, fallback: number) => {
  const number = Number(value)

  return Number.isFinite(number) ? number : fallback
}

export default function ProductActions({
  product,
  disabled,
}: ProductActionsProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const countryCode = useParams().countryCode as string

  // -----------------------------------------
  // Product quantity settings from metadata
  // -----------------------------------------

  const metadata = (product.metadata ?? {}) as ProductMetadata

  const unitLabel =
    typeof metadata.unit_label === "string" &&
    metadata.unit_label.trim()
      ? metadata.unit_label
      : "عدد"

  const minQuantity = Math.max(
    0.001,
    getValidNumber(metadata.quantity_min, 1)
  )

  const quantityStep = Math.max(
    0.001,
    getValidNumber(metadata.quantity_step, 1)
  )

  const maxQuantity =
    metadata.quantity_max != null
      ? getValidNumber(metadata.quantity_max, Infinity)
      : Infinity

  const quantityPrecision = Math.min(
    4,
    Math.max(
      0,
      getValidNumber(metadata.quantity_precision, 0)
    )
  )

  // -----------------------------------------
  // States
  // -----------------------------------------

  const [quantityInput, setQuantityInput] = useState(
    String(minQuantity)
  )

  const [options, setOptions] = useState<
    Record<string, string | undefined>
  >({})

  const [isAdding, setIsAdding] = useState(false)

  const quantity = Number(
    quantityInput.replace(/٫/g, ".").replace(/,/g, ".")
  )

  const validQuantity =
    quantityInput.trim() !== "" &&
    Number.isFinite(quantity) &&
    quantity >= minQuantity &&
    quantity <= maxQuantity

  // -----------------------------------------
  // Default variant
  // -----------------------------------------

  useEffect(() => {
    if (product.variants?.length === 1) {
      const variantOptions = optionsAsKeymap(
        product.variants[0].options
      )

      setOptions(variantOptions ?? {})
    }
  }, [product.variants])

  // -----------------------------------------
  // Selected variant
  // -----------------------------------------

  const selectedVariant = useMemo(() => {
    if (!product.variants?.length) {
      return
    }

    return product.variants.find((variant) => {
      const variantOptions = optionsAsKeymap(variant.options)

      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  // -----------------------------------------
  // Option selection
  // -----------------------------------------

  const setOptionValue = (optionId: string, value: string) => {
    setOptions((prev) => ({
      ...prev,
      [optionId]: value,
    }))
  }

  // -----------------------------------------
  // Valid variant
  // -----------------------------------------

  const isValidVariant = useMemo(() => {
    return product.variants?.some((variant) => {
      const variantOptions = optionsAsKeymap(variant.options)

      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  // -----------------------------------------
  // URL variant
  // -----------------------------------------

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())

    const value = isValidVariant ? selectedVariant?.id : null

    if (params.get("v_id") === value) {
      return
    }

    if (value) {
      params.set("v_id", value)
    } else {
      params.delete("v_id")
    }

    const query = params.toString()

    router.replace(query ? `${pathname}?${query}` : pathname)
  }, [
    selectedVariant,
    isValidVariant,
    pathname,
    router,
    searchParams,
  ])

  // -----------------------------------------
  // Stock
  // -----------------------------------------

  const inStock = useMemo(() => {
    if (!selectedVariant) {
      return false
    }

    if (!selectedVariant.manage_inventory) {
      return true
    }

    if (selectedVariant.allow_backorder) {
      return true
    }

    return (
      (selectedVariant.inventory_quantity || 0) > 0
    )
  }, [selectedVariant])

  // -----------------------------------------
  // Intersection
  // -----------------------------------------

  const actionsRef = useRef<HTMLDivElement>(null)

  const inView = useIntersection(actionsRef, "0px")

  // -----------------------------------------
  // Quantity controls
  // -----------------------------------------

  const normalizeQuantity = (value: number) => {
    const clamped = Math.min(
      maxQuantity,
      Math.max(minQuantity, value)
    )

    return Number(
      clamped.toFixed(quantityPrecision)
    )
  }

  const increaseQuantity = () => {
    const current = validQuantity ? quantity : minQuantity

    const next = normalizeQuantity(
      current + quantityStep
    )

    setQuantityInput(String(next))
  }

  const decreaseQuantity = () => {
    const current = validQuantity ? quantity : minQuantity

    const next = normalizeQuantity(
      current - quantityStep
    )

    setQuantityInput(String(next))
  }

  const handleQuantityChange = (value: string) => {
    // Support Persian and Arabic numerals
    const normalized = value
      .replace(/[۰-۹]/g, (digit) =>
        String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
      )
      .replace(/[٠-٩]/g, (digit) =>
        String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))
      )
      .replace(/٫/g, ".")
      .replace(/,/g, ".")

    // Allow typing decimal numbers
    if (/^\d*\.?\d*$/.test(normalized)) {
      setQuantityInput(normalized)
    }
  }

  const handleQuantityBlur = () => {
    if (!validQuantity) {
      setQuantityInput(String(minQuantity))
      return
    }

    setQuantityInput(
      String(normalizeQuantity(quantity))
    )
  }

  // -----------------------------------------
  // Add to cart
  // -----------------------------------------

  const handleAddToCart = async () => {
    if (
      !selectedVariant?.id ||
      !validQuantity ||
      !inStock ||
      !isValidVariant ||
      isAdding
    ) {
      return
    }

    setIsAdding(true)

    try {
      await addToCart({
        variantId: selectedVariant.id,
        quantity,
        countryCode,
      })
    } finally {
      setIsAdding(false)
    }
  }

  // -----------------------------------------
  // Button label
  // -----------------------------------------

  const buttonLabel = !selectedVariant
    ? "انتخاب نوع محصول"
    : !inStock || !isValidVariant
      ? "ناموجود"
      : !validQuantity
        ? "مقدار سفارش را بررسی کنید"
        : isAdding
          ? "در حال افزودن..."
          : "افزودن به سبد خرید"

  // -----------------------------------------
  // UI
  // -----------------------------------------

  return (
    <>
      <div
        ref={actionsRef}
        className="flex flex-col gap-5"
        dir="rtl"
      >
        {/* Options */}

        {(product.variants?.length ?? 0) > 1 && (
          <div className="space-y-5">
            {(product.options || []).map((option) => (
              <div
                key={option.id}
                className="
                  rounded-2xl
                  border border-[rgb(var(--color-border))]
                  bg-[rgb(var(--color-surface-muted))]
                  p-4
                "
              >
                <OptionSelect
                  option={option}
                  current={options[option.id]}
                  updateOption={setOptionValue}
                  title={option.title ?? ""}
                  data-testid="product-options"
                  disabled={!!disabled || isAdding}
                />
              </div>
            ))}
          </div>
        )}

        {/* Price */}

        <div
          className="
            rounded-2xl
            border border-[rgb(var(--color-border))]
            bg-[rgb(var(--color-surface-muted))]
            px-5 py-4
          "
        >
          <span className="mb-2 block text-xs text-[rgb(var(--color-foreground-muted))]">
            قیمت محصول
          </span>

          <div className="text-xl font-black text-[rgb(var(--color-primary))]">
            <ProductPrice
              product={product}
              variant={selectedVariant}
            />
          </div>
        </div>

        {/* Stock */}

        <div className="flex items-center gap-2 px-1">
          <span
            className={`
              h-2.5 w-2.5 rounded-full
              ${
                inStock
                  ? "bg-[rgb(var(--color-success))]"
                  : "bg-[rgb(var(--color-danger))]"
              }
            `}
          />

          <span
            className={`
              text-xs font-semibold
              ${
                inStock
                  ? "text-[rgb(var(--color-success))]"
                  : "text-[rgb(var(--color-danger))]"
              }
            `}
          >
            {inStock
              ? "موجود و آماده سفارش"
              : "در حال حاضر موجود نیست"}
          </span>
        </div>

        {/* Flexible Quantity */}

        <div
          className="
            rounded-2xl
            border border-[rgb(var(--color-border))]
            bg-[rgb(var(--color-surface))]
            p-4
          "
        >
          <div className="mb-3 flex items-center justify-between">
            <label
              htmlFor="product-quantity"
              className="text-sm font-bold text-[rgb(var(--color-foreground))]"
            >
              مقدار سفارش
            </label>

            <span className="rounded-lg bg-[rgb(var(--color-primary)/0.08)] px-3 py-1 text-xs font-bold text-[rgb(var(--color-primary))]">
              واحد: {unitLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Decrease */}

            <button
              type="button"
              onClick={decreaseQuantity}
              disabled={
                !validQuantity ||
                quantity <= minQuantity ||
                !!disabled ||
                isAdding
              }
              className="
                flex h-12 w-12 shrink-0
                items-center justify-center
                rounded-xl
                bg-[rgb(var(--color-surface-muted))]
                text-xl font-bold
                transition
                hover:bg-[rgb(var(--color-primary)/0.08)]
                disabled:opacity-40
              "
              aria-label="کاهش مقدار"
            >
              −
            </button>

            {/* Editable quantity */}

            <div className="relative flex-1">
              <input
                id="product-quantity"
                type="text"
                inputMode="decimal"
                dir="ltr"
                value={quantityInput}
                onChange={(e) =>
                  handleQuantityChange(e.target.value)
                }
                onBlur={handleQuantityBlur}
                disabled={!!disabled || isAdding}
                placeholder="مقدار را وارد کنید"
                className="
                  h-12 w-full
                  rounded-xl
                  border border-[rgb(var(--color-border))]
                  bg-[rgb(var(--color-surface))]
                  px-3
                  text-center text-base font-bold
                  text-[rgb(var(--color-foreground))]
                  outline-none
                  transition
                  focus:border-[rgb(var(--color-primary))]
                  disabled:opacity-50
                "
              />
            </div>

            {/* Increase */}

            <button
              type="button"
              onClick={increaseQuantity}
              disabled={
                !validQuantity ||
                quantity >= maxQuantity ||
                !!disabled ||
                isAdding
              }
              className="
                flex h-12 w-12 shrink-0
                items-center justify-center
                rounded-xl
                bg-[rgb(var(--color-surface-muted))]
                text-xl font-bold
                transition
                hover:bg-[rgb(var(--color-primary)/0.08)]
                disabled:opacity-40
              "
              aria-label="افزایش مقدار"
            >
              +
            </button>
          </div>

          {/* Quantity information */}

          <div className="mt-3 flex items-center justify-between text-[10px] text-[rgb(var(--color-foreground-muted))]">
            <span>
              حداقل سفارش: {minQuantity} {unitLabel}
            </span>

            <span>
              هر مرحله: {quantityStep} {unitLabel}
            </span>
          </div>

          {!validQuantity && (
            <p className="mt-2 text-xs text-[rgb(var(--color-danger))]">
              لطفاً مقدار معتبر وارد کنید.
            </p>
          )}
        </div>

        {/* Add to cart */}

        <Button
          onClick={handleAddToCart}
          disabled={
            !inStock ||
            !selectedVariant ||
            !!disabled ||
            isAdding ||
            !isValidVariant ||
            !validQuantity
          }
          variant="primary"
          isLoading={isAdding}
          data-testid="add-product-button"
          className="
            h-14
            w-full
            rounded-2xl
            text-sm
            font-bold
            shadow-[var(--shadow-card)]
            transition-all
            duration-200
            hover:-translate-y-0.5
            hover:shadow-[var(--shadow-elevated)]
          "
        >
          {buttonLabel}
        </Button>

        {/* Trust information */}

        <div
          className="
            grid grid-cols-2
            gap-2
            border-t border-[rgb(var(--color-border))]
            pt-5
          "
        >
          <div className="rounded-xl bg-[rgb(var(--color-surface-muted))] p-3">
            <span className="block text-xs font-bold">
              ارسال مطمئن
            </span>

            <span className="mt-1 block text-[10px] text-[rgb(var(--color-foreground-muted))]">
              تحویل در محل پروژه
            </span>
          </div>

          <div className="rounded-xl bg-[rgb(var(--color-surface-muted))] p-3">
            <span className="block text-xs font-bold">
              خرید امن
            </span>

            <span className="mt-1 block text-[10px] text-[rgb(var(--color-foreground-muted))]">
              پرداخت امن و مطمئن
            </span>
          </div>
        </div>
      </div>

      <MobileActions
        product={product}
        variant={selectedVariant}
        options={options}
        updateOptions={setOptionValue}
        inStock={inStock}
        handleAddToCart={handleAddToCart}
        isAdding={isAdding}
        show={!inView}
        optionsDisabled={!!disabled || isAdding}
      />
    </>
  )
}