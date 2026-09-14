"use client"

import { useMemo } from "react"
import { HttpTypes } from "@medusajs/types"

import { Button } from "@modules/common/components/ui"
import Thumbnail from "@modules/products/components/thumbnail"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"

type OrderCardProps = {
  order: HttpTypes.StoreOrder
}

const OrderCard = ({ order }: OrderCardProps) => {
  const numberOfLines = useMemo(() => {
    return (
      order.items?.reduce((acc, item) => {
        return acc + item.quantity
      }, 0) ?? 0
    )
  }, [order.items])

  const numberOfProducts = order.items?.length ?? 0

  const formattedDate = new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(order.created_at))

  const getStatus = () => {
    switch (order.status) {
      case "completed":
        return {
          label: "تکمیل شده",
          className:
            "bg-emerald-50 text-emerald-700 border-emerald-200",
        }

      case "pending":
        return {
          label: "در انتظار پرداخت",
          className: "bg-amber-50 text-amber-700 border-amber-200",
        }

      case "canceled":
        return {
          label: "لغو شده",
          className: "bg-red-50 text-red-700 border-red-200",
        }

      case "requires_action":
        return {
          label: "نیازمند اقدام",
          className: "bg-orange-50 text-orange-700 border-orange-200",
        }

      default:
        return {
          label: "در حال پردازش",
          className: "bg-blue-50 text-blue-700 border-blue-200",
        }
    }
  }

  const status = getStatus()

  return (
    <div
      className="
        w-full
        rounded-2xl
        border border-gray-100
        bg-white
        p-4 sm:p-5
        shadow-[0_4px_20px_rgba(0,0,0,0.04)]
        transition-all duration-300
        hover:-translate-y-[2px]
        hover:shadow-[0_8px_28px_rgba(0,0,0,0.07)]
      "
      dir="rtl"
      data-testid="order-card"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div
            className="
              flex h-11 w-11 shrink-0 items-center justify-center
              rounded-xl bg-[#1A237E]/10
              text-[#1A237E]
            "
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 2h12v20l-6-3-6 3V2Z" />
              <path d="M9 6h6" />
              <path d="M9 10h6" />
            </svg>
          </div>

          <div>
            <p className="text-xs text-gray-400">
              شماره سفارش
            </p>

            <p
              className="mt-0.5 text-sm font-bold text-gray-900"
              data-testid="order-display-id"
            >
              #{order.display_id}
            </p>
          </div>
        </div>

        <span
          className={`
inline-flex w-fit items-center gap-1.5
rounded-full border px-3 py-1.5
text-xs font-medium
${status.className}
`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {status.label}
        </span>
      </div>

      {/* Order information */}
      <div className="my-5 h-px w-full bg-gray-100" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </div>

          <div>
            <p className="text-[11px] text-gray-400">
              تاریخ ثبت سفارش
            </p>

            <p
              className="mt-1 text-sm font-medium text-gray-800"
              data-testid="order-created-at"
            >
              {formattedDate}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M3 6h18" />
              <path d="M6 6v14h12V6" />
              <path d="M8 6l1-3h6l1 3" />
              <path d="M9 10h6M9 14h6M9 18h4" />
            </svg>
          </div>

          <div>
            <p className="text-[11px] text-gray-400">
              تعداد محصولات
            </p>

            <p
              className="mt-1 text-sm font-medium text-gray-800"
              data-testid="order-items-count"
            >
              {numberOfLines.toLocaleString("fa-IR")} محصول
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M3 7h18v13H3z" />
              <path d="M3 11h18" />
              <path d="M7 15h4" />
            </svg>
          </div>

          <div>
            <p className="text-[11px] text-gray-400">
              مبلغ سفارش
            </p>

            <p
              className="mt-1 text-sm font-bold text-[#1A237E]"
              data-testid="order-amount"
            >
              {convertToLocale({
                amount: order.total,
                currency_code: order.currency_code,
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Products */}
      {numberOfProducts > 0 && (
        <>
          <div className="my-5 h-px w-full bg-gray-100" />

          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold text-gray-800">
              محصولات سفارش
            </p>

            {numberOfProducts > 3 && (
              <span className="text-xs text-gray-400">
                {numberOfProducts.toLocaleString("fa-IR")} محصول
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {order.items?.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="
                  group overflow-hidden
                  rounded-xl border border-gray-100
                  bg-gray-50/50
                  transition-colors
                  hover:border-gray-200
                "
                data-testid="order-item"
              >
                <div className="relative overflow-hidden">
                  <Thumbnail
                    thumbnail={item.thumbnail}
                    images={[]}
                    size="full"
                  />
                </div>

                <div className="p-2.5">
                  <p
                    className="
                      truncate text-xs font-semibold
                      text-gray-800
                    "
                    title={item.title}
                    data-testid="item-title"
                  >
                    {item.title}
                  </p>

                  <p className="mt-1 text-[11px] text-gray-400">
                    تعداد:{" "}
                    <span
                      className="font-medium text-gray-600"
                      data-testid="item-quantity"
                    >
                      {item.quantity.toLocaleString("fa-IR")}
                    </span>
                  </p>
                </div>
              </div>
            ))}

            {numberOfProducts > 3 && (
              <div
                className="
                  flex min-h-[150px]
                  flex-col items-center justify-center
                  rounded-xl border border-dashed
                  border-gray-200 bg-gray-50
                "
              >
                <span
                  className="
                    flex h-10 w-10 items-center justify-center
                    rounded-full bg-white
                    text-sm font-bold text-[#1A237E]
                    shadow-sm
                  "
                >
                  +{(numberOfProducts - 3).toLocaleString("fa-IR")}
                </span>

                <span className="mt-2 text-xs text-gray-500">
                  محصول دیگر
                </span>
              </div>
            )}
          </div>
        </>
      )}

      {/* Footer */}
      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-gray-400">
          {numberOfLines.toLocaleString("fa-IR")} عدد کالا در این سفارش
        </p>

        <LocalizedClientLink
          href={`/account/orders/details/${order.id}`}
          className="w-full sm:w-auto"
        >
          <Button
            data-testid="order-details-link"
            variant="secondary"
            className="
              w-full sm:w-auto
              min-w-[150px]
              rounded-xl
              border-[#1A237E]/20
              text-[#1A237E]
              transition-all
              hover:border-[#1A237E]
              hover:bg-[#1A237E]
              hover:text-white
            "
          >
            مشاهده جزئیات
          </Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default OrderCard
