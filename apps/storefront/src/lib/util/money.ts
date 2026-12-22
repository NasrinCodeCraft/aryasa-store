import { isEmpty } from "./isEmpty"

type ConvertToLocaleParams = {
  amount: number
  currency_code: string
  minimumFractionDigits?: number
  maximumFractionDigits?: number
  locale?: string
}

export const convertToLocale = ({
  amount,
  currency_code,
  locale = "fa-IR",
}: ConvertToLocaleParams) => {
  if (!currency_code || currency_code.toUpperCase() !== "IRT") {
    return new Intl.NumberFormat(locale, {
      maximumFractionDigits: 0,
    }).format(amount)
  }

  return `${new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(amount)} تومان`
}
