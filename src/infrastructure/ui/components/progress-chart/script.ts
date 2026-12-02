import { useId, useState, type MouseEvent } from "react"
import { useTranslation } from "react-i18next"
import {
  daysBetween,
  parseDayKey,
  type ProgressPoint,
} from "@/domain/entities/progress"
import { useElementWidth } from "@/infrastructure/ui/hooks/use-element-width"
import {
  formatDecimal,
  formatShortDay,
  niceCeil,
} from "@/infrastructure/ui/lib/format"

const HEIGHT = 200
const PADDING = { top: 24, right: 44, bottom: 26, left: 38 }

export type ProgressChartProps = {
  points: ProgressPoint[]
}

function niceFloor(value: number, step: number): number {
  return Math.max(Math.floor(value / step) * step, 0)
}

export function useProgressChart({ points }: ProgressChartProps) {
  const { t } = useTranslation()
  const { ref, width } = useElementWidth<HTMLDivElement>()
  const [active, setActive] = useState<number | null>(null)

  const innerWidth = Math.max(width - PADDING.left - PADDING.right, 0)
  const innerHeight = HEIGHT - PADDING.top - PADDING.bottom
  const values = points.map((point) => point.value)
  const max = Math.max(...values, 1)
  const min = Math.min(...values, max)
  const step = niceCeil(Math.max(max - min, max * 0.2) / 2)
  const yMin = niceFloor(min - step / 2, step)
  const yMax = Math.max(Math.ceil((max + step / 4) / step) * step, yMin + step)

  const first = points[0] ? parseDayKey(points[0].day) : new Date()
  const last = points.at(-1) ? parseDayKey(points.at(-1)!.day) : first
  const span = Math.max(daysBetween(first, last), 1)

  const xOf = (day: string) =>
    points.length === 1
      ? PADDING.left + innerWidth / 2
      : PADDING.left +
        (daysBetween(first, parseDayKey(day)) / span) * innerWidth
  const yOf = (value: number) =>
    PADDING.top + innerHeight - ((value - yMin) / (yMax - yMin)) * innerHeight

  const metricLabel = (point: ProgressPoint) =>
    point.metric === "estimated_max"
      ? t("progress.estimatedMax", { kg: formatDecimal(point.value) })
      : t("progress.maxReps", { reps: point.reps })

  const setLabel = (point: ProgressPoint) =>
    point.weightKg !== null
      ? t("progress.bestSet", {
          kg: formatDecimal(point.weightKg),
          reps: point.reps,
        })
      : t("progress.bestReps", { reps: point.reps })

  const dots = points.map((point) => ({
    id: point.day,
    x: xOf(point.day),
    y: yOf(point.value),
  }))

  const line = dots
    .map((dot, index) => `${index === 0 ? "M" : "L"}${dot.x},${dot.y}`)
    .join(" ")
  const baseline = PADDING.top + innerHeight
  const area =
    dots.length > 1
      ? `${line} L${dots.at(-1)!.x},${baseline} L${dots[0].x},${baseline} Z`
      : ""

  const ticks = [yMin, (yMin + yMax) / 2, yMax].map((value) => ({
    value,
    label: formatDecimal(value),
    y: yOf(value),
  }))

  const xLabels =
    points.length > 1
      ? [points[0], points.at(-1)!].map((point, index) => ({
          id: point.day,
          label: formatShortDay(point.day),
          x: xOf(point.day),
          anchor: index === 0 ? ("start" as const) : ("end" as const),
        }))
      : points.map((point) => ({
          id: point.day,
          label: formatShortDay(point.day),
          x: xOf(point.day),
          anchor: "middle" as const,
        }))

  const latest = points.at(-1)
  const endLabel = latest
    ? {
        x: xOf(latest.day) + 8,
        y: yOf(latest.value),
        text: formatDecimal(latest.value),
      }
    : null

  const onMove = (event: MouseEvent<SVGRectElement>) => {
    if (dots.length === 0) {
      return
    }
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - bounds.left + PADDING.left
    let nearest = 0
    dots.forEach((dot, index) => {
      if (Math.abs(dot.x - x) < Math.abs(dots[nearest].x - x)) {
        nearest = index
      }
    })
    setActive(nearest)
  }

  const activePoint = active === null ? null : points[active]
  const activeDot = active === null ? null : dots[active]

  const gradientId = `gradient-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`

  return {
    ref,
    gradientId,
    gradientFill: `url(#${gradientId})`,
    width,
    height: HEIGHT,
    ready: width > 0 && points.length > 0,
    line,
    area,
    dots,
    ticks,
    xLabels,
    endLabel,
    gridX1: PADDING.left,
    gridX2: width - PADDING.right,
    axisY: HEIGHT - 8,
    overlay: {
      x: PADDING.left,
      y: PADDING.top,
      width: innerWidth,
      height: innerHeight,
    },
    crosshair: activeDot
      ? { x: activeDot.x, y1: PADDING.top, y2: baseline, dotY: activeDot.y }
      : null,
    tooltip:
      activePoint && activeDot
        ? {
            left: Math.min(Math.max(activeDot.x, 80), Math.max(width - 80, 80)),
            title: formatShortDay(activePoint.day),
            detail: `${setLabel(activePoint)} · ${metricLabel(activePoint)}`,
          }
        : null,
    onMove,
    clearActive: () => setActive(null),
    rows: [...points].reverse().map((point) => ({
      id: point.day,
      day: formatShortDay(point.day),
      set: setLabel(point),
      metric: metricLabel(point),
    })),
    text: {
      table: t("progress.showTable"),
      day: t("progress.table.day"),
      set: t("progress.table.set"),
      metric: t("progress.table.metric"),
    },
  }
}
