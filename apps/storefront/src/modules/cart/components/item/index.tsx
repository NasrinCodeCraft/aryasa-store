"use client"

import { useEffect, useState } from "react"
import { Table, Text, clx } from "@modules/common/components/ui"
import { updateLineItem } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Spinner from "@modules/common/icons/spinner"
import Thumbnail from "@modules/products/components/thumbnail"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem
  type?: "full" | "preview"
  currencyCode: string
}

const Item = ({
  item,
  type = "full",
  currencyCode,
}: ItemProps) => {
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(String(item.quantity))

  useEffect(() => {
    setQuantity(String(item.quantity))
  }, [item.quantity])

  const maxQuantity = item.variant?.manage_inventory
    ? Math.max(item.variant.inventory_quantity ?? 0, 1)
    : 9999

  const changeQuantity = async (newQuantity: number) => {
    if (
      !Number.isInteger(newQuantity) ||
      newQuantity < 1 ||
      newQuantity > maxQuantity ||
      newQuantity === item.quantity
    ) {
      setQuantity(String(item.quantity))
      return
    }

    setError(null)
    setUpdating(true)

    try {
      await updateLineItem({
        lineId: item.id,
        quantity: newQuantity,
      })
    } catch (err: any) {
      setError(err.message || "خطا در تغییر تعداد محصول")
      setQuantity(String(item.quantity))
    } finally {
      setUpdating(false)
    }
  }

  const handleQuantitySubmit = () => {
    const value = Number(quantity)
    if (!Number.isInteger(value) || value < 1) {
      setQuantity(String(item.quantity))
      return
    }

    changeQuantity(value)
  }

  return (
    <Table.Row
      className="w-full"
      data-testid="product-row"
    >
      {/* Product Image */}
      <Table.Cell className="!pl-0 p-4 w-24">
        <LocalizedClientLink
          href={`/products/${item.product_handle}`}
          className={clx("flex", {
            "w-16": type === "preview",
            "small:w-24 w-12": type === "full",
          })}
        >
          <Thumbnail
            thumbnail={item.thumbnail}
            images={item.variant?.product?.images}
            size="square"
          />
        </LocalizedClientLink>
      </Table.Cell>

      {/* Product Name */}
      <Table.Cell className="text-right">
        <Text
          className="txt-medium-plus text-ui-fg-base"
          data-testid="product-title"
        >
          {item.product_title}
        </Text>
      </Table.Cell>

      {/* Quantity */}
      {type === "full" && (
        <Table.Cell>
          <div
            className="flex flex-col items-center gap-2"
            dir="rtl"
          >
            <div
              className="
                flex items-center gap-2
                rounded-xl
                border border-[rgb(var(--color-border))]
                bg-[rgb(var(--color-surface))]
                p-1
              "
            >
              {/* Increase */}
              <button
                type="button"
                disabled={updating || Number(quantity) >= maxQuantity}
                onClick={() => {
                  const next = Number(quantity || item.quantity) + 1
                  setQuantity(String(next))
                  changeQuantity(next)
                }}
                className="
                  flex h-9 w-9 items-center justify-center
                  rounded-lg
                  bg-[rgb(var(--color-surface-muted))]
                  text-lg font-bold
                  transition
                  hover:bg-[rgb(var(--color-primary)/0.1)]
                  disabled:opacity-40
                "
                aria-label="افزایش تعداد"
              >
                +
              </button>

              {/* Editable Quantity */}
              <input
                type="number"
                min={1}
                max={maxQuantity}
                value={quantity}
                disabled={updating}
                onChange={(e) => setQuantity(e.target.value)}
                onBlur={handleQuantitySubmit}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.currentTarget.blur()
                  }
                }}
                className="
                  h-9 w-16
                  rounded-lg
                  border border-[rgb(var(--color-border))]
                  bg-transparent
                  text-center
                  text-sm font-bold
                  text-[rgb(var(--color-foreground))]
                  outline-none
                  focus:border-[rgb(var(--color-primary))]
                  disabled:opacity-50
                "
                aria-label="تعداد محصول"
              />

              {/* Decrease */}
              <button
                type="button"
                disabled={updating || Number(quantity) <= 1}
                onClick={() => {
                  const next = Math.max(1, Number(quantity || item.quantity) - 1)
                  setQuantity(String(next))
                  changeQuantity(next)
                }}
                className="
                  flex h-9 w-9 items-center justify-center
                  rounded-lg
                  bg-[rgb(var(--color-surface-muted))]
                  text-lg font-bold
                  transition
                  hover:bg-[rgb(var(--color-primary)/0.1)]
                  disabled:opacity-40
                "
                aria-label="کاهش تعداد"
              >
                −
              </button>
            </div>

            {updating && (
              <div className="flex items-center gap-1 text-xs text-ui-fg-muted">
                <Spinner />
                <span>در حال بروزرسانی</span>
              </div>
            )}

            <ErrorMessage
              error={error}
              data-testid="product-error-message"
            />
          </div>
        </Table.Cell>
      )}

      {/* Unit Price */}
      {type === "full" && (
        <Table.Cell className="hidden small:table-cell">
          <LineItemUnitPrice
            item={item}
            style="tight"
            currencyCode={currencyCode}
          />
        </Table.Cell>
      )}

      {/* Total Price */}
      <Table.Cell className="!pr-0">
        <div
          className={clx("", {
            "flex flex-col items-end h-full justify-center":
              type === "preview",
          })}
        >
          {type === "preview" && (
            <div className="flex gap-x-1">
              <Text className="text-ui-fg-muted">
                {item.quantity}x
              </Text>

              <LineItemUnitPrice
                item={item}
                style="tight"
                currencyCode={currencyCode}
              />
            </div>
          )}

          <LineItemPrice
            item={item}
            style="tight"
            currencyCode={currencyCode}
          />
        </div>
      </Table.Cell>

      {/* Delete */}
      {type === "full" && (
        <Table.Cell className="!pr-0">
          <DeleteButton
            id={item.id}
            data-testid="product-delete-button"
          />
        </Table.Cell>
      )}
    </Table.Row>
  )
}

export default Item