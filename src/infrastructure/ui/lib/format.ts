import { i18n } from "@/infrastructure/ui/i18n"

const formatters = new Map<string, Intl.NumberFormat>()

function numberFormat(locale: string): Intl.NumberFormat {
  let formatter = formatters.get(locale)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { useGrouping: "always" })
    formatters.set(locale, formatter)
  }
  return formatter
}

export function formatNumber(value: number): string {
  return numberFormat(i18n.resolvedLanguage ?? i18n.language).format(value)
}
