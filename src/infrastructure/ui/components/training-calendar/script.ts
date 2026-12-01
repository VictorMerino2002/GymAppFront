import { useTranslation } from "react-i18next"
import type { CalendarDay } from "@/domain/entities/progress"
import {
  formatMonth,
  formatWeekday,
  pluralForm,
} from "@/infrastructure/ui/lib/format"

const LEVEL_LIMITS = [0, 6, 12, 18]
const WEEKDAY_KEYS = ["0", null, "2", null, "4", null, null] as const

export type TrainingCalendarProps = {
  days: CalendarDay[]
}

function levelOf(sets: number): number {
  if (sets <= 0) {
    return 0
  }
  const index = LEVEL_LIMITS.findIndex((limit) => sets <= limit)
  return index === -1 ? LEVEL_LIMITS.length : index
}

export function useTrainingCalendar({ days }: TrainingCalendarProps) {
  const { t } = useTranslation()
  const weeks = Math.ceil(days.length / 7)
  const trainedDays = days.filter((day) => day.sets > 0).length

  const describe = (day: CalendarDay) =>
    `${formatWeekday(day.day)}: ${
      day.sets > 0
        ? t(`progress.sets.${pluralForm(day.sets)}`, { count: day.sets })
        : t("progress.restDay")
    }`

  const columns = Array.from({ length: weeks }, (_, week) => {
    const weekDays = days.slice(week * 7, week * 7 + 7)
    const first = weekDays[0]
    const previous = days[(week - 1) * 7]
    const startsMonth =
      week === 0 ||
      (first && previous && first.day.slice(0, 7) !== previous.day.slice(0, 7))
    return {
      id: first?.day ?? String(week),
      month: startsMonth && first ? formatMonth(first.day) : null,
      cells: weekDays.map((day) => ({
        id: day.day,
        level: day.isFuture ? null : levelOf(day.sets),
        title: day.isFuture ? null : describe(day),
      })),
    }
  })

  const weekdayLabels = WEEKDAY_KEYS.map((key, index) => ({
    id: index,
    label: key ? t(`progress.weekdays.${key}`) : "",
  }))

  return {
    columns,
    weekdayLabels,
    levels: [0, 1, 2, 3, 4],
    summary: t("progress.calendarSummary", {
      days: t(`progress.days.${pluralForm(trainedDays)}`, {
        count: trainedDays,
      }),
      weeks,
    }),
    text: {
      less: t("progress.less"),
      more: t("progress.more"),
    },
  }
}
