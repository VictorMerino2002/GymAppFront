import type { ExerciseHistory } from "./exercise_history"

const DAY_MS = 24 * 60 * 60 * 1000

export type DayKey = string

export type PeriodTotals = {
  days: number
  sets: number
  volumeKg: number
}

export type WeekTotals = PeriodTotals & {
  weekStart: DayKey
}

export type CalendarDay = {
  day: DayKey
  sets: number
  isFuture: boolean
}

export type WorkoutExercise = {
  exerciseId: string
  sets: number
  bestWeightKg: number | null
  bestReps: number | null
}

export type Workout = {
  id: string
  day: DayKey
  startedAt: string
  sessionId: string | null
  sets: number
  volumeKg: number
  exercises: WorkoutExercise[]
}

export type ProgressPoint = {
  day: DayKey
  weightKg: number | null
  reps: number
  value: number
  metric: "estimated_max" | "reps"
}

function pad(value: number): string {
  return String(value).padStart(2, "0")
}

export function dayKey(date: Date): DayKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseDayKey(day: DayKey): Date {
  const [year, month, date] = day.split("-").map(Number)
  return new Date(year, month - 1, date)
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function startOfWeek(date: Date): Date {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const offset = (start.getDay() + 6) % 7
  return addDays(start, -offset)
}

export function rangeStart(weeks: number, today: Date): Date {
  return addDays(startOfWeek(today), -(weeks - 1) * 7)
}

function entryDay(entry: ExerciseHistory): DayKey {
  return dayKey(new Date(entry.performed_at))
}

function volumeOf(entry: ExerciseHistory): number {
  return (entry.weight_kg ?? 0) * (entry.reps ?? 0)
}

function totals(entries: ExerciseHistory[]): PeriodTotals {
  return {
    days: new Set(entries.map(entryDay)).size,
    sets: entries.length,
    volumeKg: Math.round(
      entries.reduce((sum, entry) => sum + volumeOf(entry), 0)
    ),
  }
}

export function weeklyTotals(
  entries: ExerciseHistory[],
  weeks: number,
  today: Date
): WeekTotals[] {
  const first = rangeStart(weeks, today)
  const buckets = new Map<DayKey, ExerciseHistory[]>()
  for (let index = 0; index < weeks; index += 1) {
    buckets.set(dayKey(addDays(first, index * 7)), [])
  }
  for (const entry of entries) {
    const week = dayKey(startOfWeek(new Date(entry.performed_at)))
    buckets.get(week)?.push(entry)
  }
  return [...buckets.entries()].map(([weekStart, weekEntries]) => ({
    weekStart,
    ...totals(weekEntries),
  }))
}

export function calendarDays(
  entries: ExerciseHistory[],
  weeks: number,
  today: Date
): CalendarDay[] {
  const first = rangeStart(weeks, today)
  const todayKey = dayKey(today)
  const counts = new Map<DayKey, number>()
  for (const entry of entries) {
    const day = entryDay(entry)
    counts.set(day, (counts.get(day) ?? 0) + 1)
  }
  return Array.from({ length: weeks * 7 }, (_, index) => {
    const day = dayKey(addDays(first, index))
    return { day, sets: counts.get(day) ?? 0, isFuture: day > todayKey }
  })
}

function isBetter(
  candidate: ExerciseHistory,
  best: { weight: number | null; reps: number | null }
): boolean {
  const weight = candidate.weight_kg ?? 0
  const bestWeight = best.weight ?? 0
  return (
    weight > bestWeight ||
    (weight === bestWeight && (candidate.reps ?? 0) > (best.reps ?? 0))
  )
}

export function groupWorkouts(entries: ExerciseHistory[]): Workout[] {
  const workouts = new Map<string, ExerciseHistory[]>()
  for (const entry of entries) {
    const id = `${entryDay(entry)}|${entry.session_id ?? "free"}`
    workouts.set(id, [...(workouts.get(id) ?? []), entry])
  }

  return [...workouts.entries()]
    .map(([id, workoutEntries]) => {
      const sorted = [...workoutEntries].sort((a, b) =>
        a.performed_at.localeCompare(b.performed_at)
      )
      const exercises = new Map<string, WorkoutExercise>()
      for (const entry of sorted) {
        const current = exercises.get(entry.exercise_id) ?? {
          exerciseId: entry.exercise_id,
          sets: 0,
          bestWeightKg: null,
          bestReps: null,
        }
        current.sets += 1
        if (
          isBetter(entry, {
            weight: current.bestWeightKg,
            reps: current.bestReps,
          })
        ) {
          current.bestWeightKg = entry.weight_kg
          current.bestReps = entry.reps
        }
        exercises.set(entry.exercise_id, current)
      }
      return {
        id,
        day: entryDay(sorted[0]),
        sessionId: sorted[0].session_id,
        sets: sorted.length,
        volumeKg: totals(sorted).volumeKg,
        exercises: [...exercises.values()],
        startedAt: sorted[0].performed_at,
      }
    })
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
}

export function estimatedMax(weightKg: number, reps: number): number {
  return reps <= 1 ? weightKg : weightKg * (1 + reps / 30)
}

export function exerciseProgress(entries: ExerciseHistory[]): ProgressPoint[] {
  const usesWeight = entries.some((entry) => (entry.weight_kg ?? 0) > 0)
  const byDay = new Map<DayKey, ProgressPoint>()

  for (const entry of entries) {
    if (entry.reps === null) {
      continue
    }
    const weight = entry.weight_kg ?? 0
    const value = usesWeight ? estimatedMax(weight, entry.reps) : entry.reps
    const day = entryDay(entry)
    const current = byDay.get(day)
    if (!current || value > current.value) {
      byDay.set(day, {
        day,
        weightKg: usesWeight ? weight : null,
        reps: entry.reps,
        value: Math.round(value * 10) / 10,
        metric: usesWeight ? "estimated_max" : "reps",
      })
    }
  }

  return [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day))
}

export function daysBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / DAY_MS)
}
