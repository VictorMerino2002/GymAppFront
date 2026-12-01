import { i18n } from "@/infrastructure/ui/i18n"

const numberFormatters = new Map<string, Intl.NumberFormat>()
const dateFormatters = new Map<string, Intl.DateTimeFormat>()

function currentLocale(): string {
  return i18n.resolvedLanguage ?? i18n.language
}

function numberFormat(locale: string): Intl.NumberFormat {
  let formatter = numberFormatters.get(locale)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { useGrouping: "always" })
    numberFormatters.set(locale, formatter)
  }
  return formatter
}

function dateFormat(locale: string): Intl.DateTimeFormat {
  let formatter = dateFormatters.get(locale)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    dateFormatters.set(locale, formatter)
  }
  return formatter
}

export function formatNumber(value: number): string {
  return numberFormat(currentLocale()).format(value)
}

export function formatDecimal(value: number): string {
  return new Intl.NumberFormat(currentLocale(), {
    useGrouping: false,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatDate(isoDate: string): string {
  return dateFormat(currentLocale()).format(new Date(isoDate))
}

export function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1)
}

export function formatDuration(totalSecs: number): string {
  const secs = Math.max(0, Math.round(totalSecs))
  const minutes = Math.floor(secs / 60)
  const seconds = secs % 60
  return `${minutes}:${String(seconds).padStart(2, "0")}`
}

export function pluralForm(count: number): "one" | "other" {
  return count === 1 ? "one" : "other"
}

function parseDay(isoDay: string): Date {
  const [year, month, day] = isoDay.split("-").map(Number)
  return new Date(year, month - 1, day)
}

export function formatDay(isoDay: string): string {
  return dateFormat(currentLocale()).format(parseDay(isoDay))
}

export function daysSince(isoDay: string, now: Date = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const millisPerDay = 24 * 60 * 60 * 1000
  return Math.round(
    (today.getTime() - parseDay(isoDay).getTime()) / millisPerDay
  )
}

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", 24 * 60 * 60],
  ["hour", 60 * 60],
  ["minute", 60],
]

export function formatRelativeTime(
  isoDate: string,
  now: Date = new Date()
): string {
  const seconds = (new Date(isoDate).getTime() - now.getTime()) / 1000
  const format = new Intl.RelativeTimeFormat(currentLocale(), {
    numeric: "auto",
  })
  for (const [unit, size] of RELATIVE_UNITS) {
    if (Math.abs(seconds) >= size) {
      if (unit === "day" && Math.abs(seconds) >= 7 * size) {
        return dateFormat(currentLocale()).format(new Date(isoDate))
      }
      return format.format(Math.round(seconds / size), unit)
    }
  }
  return format.format(0, "minute")
}

export function formatLongDate(date: Date = new Date()): string {
  const text = new Intl.DateTimeFormat(currentLocale(), {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date)
  return capitalize(text)
}

export function formatShortDay(isoDay: string): string {
  return new Intl.DateTimeFormat(currentLocale(), {
    day: "numeric",
    month: "short",
  }).format(parseDay(isoDay))
}

export function formatWeekday(isoDay: string): string {
  return capitalize(
    new Intl.DateTimeFormat(currentLocale(), {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(parseDay(isoDay))
  )
}

export function formatMonth(isoDay: string): string {
  return new Intl.DateTimeFormat(currentLocale(), { month: "short" }).format(
    parseDay(isoDay)
  )
}

export function niceCeil(value: number): number {
  if (value <= 0) {
    return 1
  }
  const magnitude = 10 ** Math.floor(Math.log10(value))
  const step = [1, 2, 2.5, 5, 10].find((factor) => factor * magnitude >= value)
  return (step ?? 10) * magnitude
}
