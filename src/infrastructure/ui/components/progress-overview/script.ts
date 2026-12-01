import { useQueries, useQuery } from "@tanstack/react-query"
import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import {
  calendarDays,
  dayKey,
  groupWorkouts,
  rangeStart,
  weeklyTotals,
  type WeekTotals,
  type Workout,
} from "@/domain/entities/progress"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import {
  capitalize,
  formatDecimal,
  formatNumber,
  formatWeekday,
  pluralForm,
} from "@/infrastructure/ui/lib/format"

const WEEKS = 12
const WORKOUTS_STEP = 3

type Metric = "days" | "sets" | "volumeKg"

export function useProgressOverview() {
  const { t } = useTranslation()
  const today = useMemo(() => new Date(), [])
  const from = useMemo(() => rangeStart(WEEKS, today), [today])
  const [visible, setVisible] = useState(WORKOUTS_STEP)

  const query = useQuery({
    queryKey: queryKeys.historyRange(dayKey(from)),
    queryFn: () =>
      dependencies.listHistoryRangeUseCase.execute({ from, to: new Date() }),
  })

  const entries = useMemo(() => query.data ?? [], [query.data])
  const weeks = useMemo(
    () => weeklyTotals(entries, WEEKS, today),
    [entries, today]
  )
  const calendar = useMemo(
    () => calendarDays(entries, WEEKS, today),
    [entries, today]
  )
  const workouts = useMemo(() => groupWorkouts(entries), [entries])
  const shown = workouts.slice(0, visible)

  const sessionIds = [
    ...new Set(
      shown.flatMap((workout) => (workout.sessionId ? [workout.sessionId] : []))
    ),
  ]
  const exerciseIds = [
    ...new Set(
      shown.flatMap((workout) => workout.exercises.map((e) => e.exerciseId))
    ),
  ]

  const sessionQueries = useQueries({
    queries: sessionIds.map((id) => ({
      queryKey: queryKeys.session(id),
      queryFn: () => dependencies.getSessionUseCase.execute(id),
      retry: false,
    })),
  })
  const exerciseQueries = useQueries({
    queries: exerciseIds.map((id) => ({
      queryKey: queryKeys.exercise(id),
      queryFn: () => dependencies.getExerciseUseCase.execute(id),
      staleTime: Infinity,
    })),
  })

  const sessionNames = new Map(
    sessionIds.map((id, index) => [id, sessionQueries[index]?.data?.name])
  )
  const exerciseNames = new Map(
    exerciseIds.map((id, index) => [id, exerciseQueries[index]?.data?.name])
  )

  const thisWeek = weeks.at(-1)
  const lastWeek = weeks.at(-2)

  const delta = (metric: Metric, current: WeekTotals, previous: WeekTotals) => {
    const difference = current[metric] - previous[metric]
    const value =
      metric === "volumeKg"
        ? `${formatNumber(Math.abs(difference))} kg`
        : formatNumber(Math.abs(difference))
    return {
      direction: difference > 0 ? "up" : difference < 0 ? "down" : "same",
      text:
        difference === 0
          ? t("progress.deltaSame")
          : t("progress.delta", {
              sign: difference > 0 ? "+" : "−",
              value,
            }),
    }
  }

  const summary =
    thisWeek && lastWeek
      ? (["days", "sets", "volumeKg"] as const).map((metric) => ({
          id: metric,
          label: t(`progress.summary.${metric}`),
          value:
            metric === "volumeKg"
              ? `${formatNumber(thisWeek.volumeKg)} kg`
              : formatNumber(thisWeek[metric]),
          delta: delta(metric, thisWeek, lastWeek),
        }))
      : []

  const bestSet = (exercise: Workout["exercises"][number]) => {
    if (
      exercise.bestWeightKg &&
      exercise.bestWeightKg > 0 &&
      exercise.bestReps
    ) {
      return t("progress.bestSet", {
        kg: formatDecimal(exercise.bestWeightKg),
        reps: exercise.bestReps,
      })
    }
    return exercise.bestReps
      ? t("progress.bestReps", { reps: exercise.bestReps })
      : null
  }

  const workoutItems = shown.map((workout) => ({
    id: workout.id,
    date: formatWeekday(workout.day),
    title: workout.sessionId
      ? (sessionNames.get(workout.sessionId) ?? t("progress.workout.session"))
      : t("progress.workout.free"),
    sessionTo: workout.sessionId ? `/sessions/${workout.sessionId}` : null,
    meta: [
      t(`progress.sets.${pluralForm(workout.sets)}`, { count: workout.sets }),
      workout.volumeKg > 0
        ? t("progress.volume", { kg: formatNumber(workout.volumeKg) })
        : null,
    ]
      .filter(Boolean)
      .join(" · "),
    exercises: workout.exercises.map((exercise) => ({
      id: exercise.exerciseId,
      to: `/exercises/${exercise.exerciseId}`,
      name: capitalize(
        exerciseNames.get(exercise.exerciseId) ??
          t("profile.records.unknownExercise")
      ),
      detail: [
        t(`progress.sets.${pluralForm(exercise.sets)}`, {
          count: exercise.sets,
        }),
        bestSet(exercise),
      ]
        .filter(Boolean)
        .join(" · "),
    })),
  }))

  return {
    isPending: query.isPending,
    isError: query.isError,
    isEmpty: query.isSuccess && entries.length === 0,
    retry: () => {
      void query.refetch()
    },
    summary,
    weeks,
    calendar,
    workoutItems,
    hasMoreWorkouts: workouts.length > visible,
    showMoreWorkouts: () => setVisible((count) => count + WORKOUTS_STEP),
    exerciseLinkState: { backTo: "/profile" },
    text: {
      subtitle: t("progress.subtitle", { weeks: WEEKS }),
      loading: t("progress.loading"),
      loadError: t("progress.loadError"),
      retry: t("progress.retry"),
      empty: t("progress.empty"),
      startTraining: t("progress.startTraining"),
      summaryLabel: t("progress.summaryLabel"),
      weeklyTitle: t("progress.weeklyTitle"),
      calendarTitle: t("progress.calendarTitle"),
      workoutsTitle: t("progress.workoutsTitle"),
      more: t("progress.moreWorkouts"),
    },
  }
}
