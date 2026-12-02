import { useId, useState } from "react"
import { useTranslation } from "react-i18next"
import type { WeekTotals } from "@/domain/entities/progress"
import { useElementWidth } from "@/infrastructure/ui/hooks/use-element-width"
import {
  formatNumber,
  formatShortDay,
  niceCeil,
  pluralForm,
} from "@/infrastructure/ui/lib/format"

const HEIGHT = 200
const PADDING = { top: 20, right: 8, bottom: 26, left: 34 }
const MAX_BAR = 24
const RADIUS = 4
const MIN_LABEL_BAND = 46

export type WeekChartProps = {
  weeks: WeekTotals[]
}

function columnPath(x: number, y: number, width: number, height: number) {
  if (height <= 0) {
    return ""
  }
  const r = Math.min(RADIUS, width / 2, height)
  const bottom = y + height
  return [
    `M${x},${bottom}`,
    `V${y + r}`,
    `Q${x},${y} ${x + r},${y}`,
    `H${x + width - r}`,
    `Q${x + width},${y} ${x + width},${y + r}`,
    `V${bottom}`,
    "Z",
  ].join(" ")
}

export function useWeekChart({ weeks }: WeekChartProps) {
  const { t } = useTranslation()
  const { ref, width } = useElementWidth<HTMLDivElement>()
  const [active, setActive] = useState<number | null>(null)

  const innerWidth = Math.max(width - PADDING.left - PADDING.right, 0)
  const innerHeight = HEIGHT - PADDING.top - PADDING.bottom
  const maxSets = niceCeil(Math.max(...weeks.map((week) => week.sets), 0))
  const band = weeks.length > 0 ? innerWidth / weeks.length : 0
  const barWidth = Math.min(MAX_BAR, band * 0.6)
  const labelEvery =
    band >= MIN_LABEL_BAND ? 1 : Math.ceil(MIN_LABEL_BAND / Math.max(band, 1))
  const scale = (sets: number) => (sets / maxSets) * innerHeight

  const describe = (week: WeekTotals) => {
    const sets = t(`progress.sets.${pluralForm(week.sets)}`, {
      count: week.sets,
    })
    const days = t(`progress.days.${pluralForm(week.days)}`, {
      count: week.days,
    })
    const volume =
      week.volumeKg > 0
        ? t("progress.volume", { kg: formatNumber(week.volumeKg) })
        : null
    return {
      title: t("progress.weekOf", { date: formatShortDay(week.weekStart) }),
      detail: [sets, days, volume].filter(Boolean).join(" · "),
    }
  }

  const bars = weeks.map((week, index) => {
    const height = scale(week.sets)
    const x = PADDING.left + band * index + (band - barWidth) / 2
    const y = PADDING.top + innerHeight - height
    const info = describe(week)
    return {
      id: week.weekStart,
      path: columnPath(x, y, barWidth, height),
      hit: { x: PADDING.left + band * index, width: band },
      label:
        index % labelEvery === (weeks.length - 1) % labelEvery
          ? formatShortDay(week.weekStart)
          : null,
      labelX: x + barWidth / 2,
      isLast: index === weeks.length - 1,
      valueLabel: week.sets > 0 ? formatNumber(week.sets) : null,
      valueY: y - 6,
      ariaLabel: `${info.title}: ${info.detail}`,
      tooltip: info,
      tooltipLeft: Math.min(
        Math.max(x + barWidth / 2, 70),
        Math.max(width - 70, 70)
      ),
      activate: () => setActive(index),
    }
  })

  const ticks = [0, maxSets / 2, maxSets].map((value) => ({
    value,
    label: formatNumber(value),
    y: PADDING.top + innerHeight - scale(value),
  }))

  const rows = weeks.map((week) => {
    const info = describe(week)
    return { id: week.weekStart, week: info.title, detail: info.detail }
  })

  const gradientId = `gradient-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`

  return {
    ref,
    gradientId,
    gradientFill: `url(#${gradientId})`,
    width,
    height: HEIGHT,
    ready: width > 0,
    bars,
    ticks,
    gridX1: PADDING.left,
    gridX2: width - PADDING.right,
    axisY: HEIGHT - 8,
    activeBar: active === null ? null : bars[active],
    clearActive: () => setActive(null),
    rows,
    text: {
      table: t("progress.showTable"),
      week: t("progress.table.week"),
      detail: t("progress.table.detail"),
    },
  }
}
