import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { useParams } from "react-router"
import {
  adjustRest,
  completeSet,
  endRest,
  finishEarly,
  markCompleted,
  REST_STEP_SECS,
  restRemainingSecs,
  setLoad,
  startWorkout,
  stepReps,
  stepWeight,
  upcomingExerciseIndex,
  WEIGHT_STEP_KG,
  type SetLoad,
  type Workout,
} from "@/domain/entities/workout"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { ApiError } from "@/infrastructure/http/api_error"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import { useRestReminder } from "@/infrastructure/ui/hooks/use-rest-reminder"
import {
  capitalize,
  formatDecimal,
  formatDuration,
  formatNumber,
  pluralForm,
} from "@/infrastructure/ui/lib/format"

const TICK_MS = 250
const RING_RADIUS = 120
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
const REST_END_VIBRATION_MS = [200, 100, 200]

type StepStatus = "done" | "current" | "pending"

function readStoredWorkout(sessionId: string): Workout | null {
  const stored = dependencies.workoutStorage.load()
  return stored && stored.sessionId === sessionId && stored.phase !== "done"
    ? stored
    : null
}

function stepStatus(index: number, current: number, phase: string): StepStatus {
  if (phase === "finishing" || phase === "done" || index < current) {
    return "done"
  }
  return index === current ? "current" : "pending"
}

function useScreenWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) {
      return
    }
    let sentinel: WakeLockSentinel | null = null
    let released = false
    navigator.wakeLock
      .request("screen")
      .then((lock) => {
        if (released) {
          void lock.release()
        } else {
          sentinel = lock
        }
      })
      .catch(() => undefined)
    return () => {
      released = true
      void sentinel?.release()
    }
  }, [active])
}

export function useWorkoutPage() {
  const { t } = useTranslation()
  const { sessionId = "" } = useParams()
  const queryClient = useQueryClient()
  const { data: profile } = useProfile()

  const [storedWorkout, setWorkout] = useState(() =>
    readStoredWorkout(sessionId)
  )
  const [now, setNow] = useState(() => Date.now())
  const [lastXp, setLastXp] = useState(0)
  const [confirmingFinish, setConfirmingFinish] = useState(false)

  const sessionQuery = useQuery({
    queryKey: queryKeys.session(sessionId),
    queryFn: () => dependencies.getSessionUseCase.execute(sessionId),
  })

  const session = sessionQuery.data
  const workout = storedWorkout ?? (session ? startWorkout(session) : null)
  const phase = workout?.phase
  const restEndsAt = workout?.restEndsAt ?? null

  const current = session?.exercises[workout?.exerciseIndex ?? 0]
  const currentExerciseId = current?.exercise_id ?? ""

  const exerciseQuery = useQuery({
    queryKey: queryKeys.exercise(currentExerciseId),
    queryFn: () => dependencies.getExerciseUseCase.execute(currentExerciseId),
    enabled: currentExerciseId !== "",
  })

  const lastSetQuery = useQuery({
    queryKey: queryKeys.lastSet(currentExerciseId),
    queryFn: () =>
      dependencies.listExerciseHistoryUseCase.execute({
        exerciseId: currentExerciseId,
        limit: 1,
      }),
    enabled: currentExerciseId !== "",
  })

  useEffect(() => {
    if (storedWorkout && storedWorkout.phase !== "done") {
      dependencies.workoutStorage.save(storedWorkout)
    }
  }, [storedWorkout])

  useEffect(() => {
    if (!session || phase !== "rest" || restEndsAt === null) {
      return
    }
    const interval = window.setInterval(() => {
      const tick = Date.now()
      setNow(tick)
      if (tick >= restEndsAt) {
        navigator.vibrate?.(REST_END_VIBRATION_MS)
        setWorkout((previous) =>
          previous ? endRest(session, previous) : previous
        )
      }
    }, TICK_MS)
    return () => window.clearInterval(interval)
  }, [session, phase, restEndsAt])

  useScreenWakeLock(phase === "exercise" || phase === "rest")

  const completeMutation = useMutation({
    mutationFn: () => dependencies.completeSessionUseCase.execute(sessionId),
    onSuccess: (completion) => {
      setWorkout((previous) =>
        previous ? markCompleted(previous, completion) : previous
      )
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile })
    },
  })

  const logSetMutation = useMutation({
    mutationFn: (load: SetLoad) =>
      dependencies.logSetUseCase.execute({
        exercise_id: currentExerciseId,
        session_id: sessionId,
        weight_kg: load.weightKg ?? undefined,
        reps: load.reps,
      }),
  })

  const defaultLoad: SetLoad = (() => {
    const last = lastSetQuery.data?.items[0]
    return {
      weightKg: last?.weight_kg ?? null,
      reps: last?.reps ?? current?.reps ?? 1,
    }
  })()

  const load = (workout && workout.loads[workout.exerciseIndex]) ?? defaultLoad

  const update = (change: (workout: Workout) => Workout) => {
    if (!session) {
      return
    }
    setWorkout((previous) => change(previous ?? startWorkout(session)))
  }

  const changeLoad = (next: SetLoad) => {
    update((previous) => setLoad(previous, previous.exerciseIndex, next))
  }

  const weightDown = () =>
    changeLoad({ ...load, weightKg: stepWeight(load.weightKg, -1) })
  const weightUp = () =>
    changeLoad({ ...load, weightKg: stepWeight(load.weightKg, 1) })
  const repsDown = () => changeLoad({ ...load, reps: stepReps(load.reps, -1) })
  const repsUp = () => changeLoad({ ...load, reps: stepReps(load.reps, 1) })

  const complete = () => {
    completeMutation.mutate()
  }

  const markDone = () => {
    if (!session || !workout || logSetMutation.isPending) {
      return
    }
    logSetMutation.mutate(load, {
      onSuccess: (entry) => {
        const tick = Date.now()
        const next = completeSet(session, workout, entry.xp_awarded, tick)
        setNow(tick)
        setLastXp(entry.xp_awarded)
        setWorkout(setLoad(next, workout.exerciseIndex, load))
        void queryClient.invalidateQueries({
          queryKey: ["exercise-history", currentExerciseId],
        })
        void queryClient.invalidateQueries({
          queryKey: ["exercise-history", "range"],
        })
        if (next.phase === "finishing") {
          complete()
        }
      },
    })
  }

  const restMinus = () => {
    const tick = Date.now()
    setNow(tick)
    update((previous) => adjustRest(previous, -REST_STEP_SECS, tick))
  }

  const restPlus = () => {
    const tick = Date.now()
    setNow(tick)
    update((previous) => adjustRest(previous, REST_STEP_SECS, tick))
  }

  const skipRest = () => {
    if (session) {
      update((previous) => endRest(session, previous))
    }
  }

  const askFinish = () => setConfirmingFinish(true)
  const cancelFinish = () => setConfirmingFinish(false)
  const confirmFinish = () => {
    setConfirmingFinish(false)
    update(finishEarly)
    complete()
  }

  const setLabel = (weightKg: number | null, reps: number | null) => {
    if (weightKg !== null && reps !== null) {
      return t("exercise.setValue", { weight: formatNumber(weightKg), reps })
    }
    if (reps !== null) {
      return t("exercise.repsOnly", { reps })
    }
    return "—"
  }

  const lastEntry = lastSetQuery.data?.items[0]
  const record = profile?.personal_records[currentExerciseId]

  const remaining = workout
    ? Math.min(restRemainingSecs(workout, now), workout.restTotalSecs)
    : 0
  const restTotal = workout?.restTotalSecs ?? 0

  const view = (() => {
    if (!session || !workout || !current) {
      return null
    }
    const upcomingIndex = upcomingExerciseIndex(session, workout)
    const upcoming =
      upcomingIndex === null ? null : session.exercises[upcomingIndex]
    const sameExercise = upcomingIndex === workout.exerciseIndex

    return {
      sessionName: session.name,
      progress: t("workout.exerciseOf", {
        current: workout.exerciseIndex + 1,
        total: session.exercises.length,
      }),
      xp: t("workout.xp", { xp: workout.xp }),
      steps: session.exercises.map((exercise, index) => ({
        id: `${index}-${exercise.exercise_id}`,
        name: capitalize(exercise.name),
        status: stepStatus(index, workout.exerciseIndex, workout.phase),
      })),
      exercise: {
        name: capitalize(current.name),
        imageUrl: exerciseQuery.data?.img_url ?? null,
        techniqueTo: `/exercises/${current.exercise_id}`,
        meta: [
          t("workout.target", { sets: current.sets, reps: current.reps }),
          t("workout.restInfo", { rest: formatDuration(current.rest_secs) }),
        ].join(" · "),
        setNumber: t("workout.setOf", { current: workout.setIndex + 1 }),
        setTotal: t("workout.setTotal", { total: current.sets }),
        dots: Array.from({ length: current.sets }, (_, index) => ({
          id: index,
          status: stepStatus(index, workout.setIndex, workout.phase),
        })),
        weight: formatDecimal(load.weightKg ?? 0),
        reps: String(load.reps),
        history: [
          t("workout.lastTime", {
            value: lastEntry
              ? setLabel(lastEntry.weight_kg, lastEntry.reps)
              : "—",
          }),
          t("workout.record", {
            value: record ? setLabel(record.weight_kg, record.reps) : "—",
          }),
        ].join(" · "),
      },
      rest: {
        saved:
          lastXp > 0
            ? t("workout.restSaved", { xp: lastXp })
            : t("workout.restSavedNoXp"),
        clock: formatDuration(remaining),
        total: t("workout.restOf", { total: formatDuration(restTotal) }),
        ringCircumference: RING_CIRCUMFERENCE,
        ringOffset:
          restTotal > 0
            ? RING_CIRCUMFERENCE * (1 - remaining / restTotal)
            : RING_CIRCUMFERENCE,
        next: upcoming
          ? {
              label: sameExercise
                ? t("workout.nextSet")
                : t("workout.nextExercise"),
              name: capitalize(upcoming.name),
              detail: t("workout.nextDetail", {
                set: sameExercise ? workout.setIndex + 2 : 1,
                sets: upcoming.sets,
                reps: upcoming.reps,
              }),
            }
          : null,
      },
      completion: workout.completion
        ? {
            detail: t("workout.completedDetail", {
              name: session.name,
              sets: t(`training.setsCount.${pluralForm(workout.setsDone)}`, {
                count: workout.setsDone,
              }),
            }),
            xp: t("workout.xp", { xp: workout.xp }),
            level: t("workout.completedLevel", {
              level: workout.completion.level,
            }),
            streak: profile
              ? t("workout.streak", { count: profile.stats.streak_weeks })
              : null,
          }
        : null,
    }
  })()

  const isNotFound =
    sessionQuery.error instanceof ApiError &&
    (sessionQuery.error.status === 404 || sessionQuery.error.status === 400)

  const retry = () => {
    void sessionQuery.refetch()
  }

  const text = {
    close: t("workout.close"),
    loading: t("workout.loading"),
    loadError: isNotFound ? t("workout.notFound") : t("workout.loadError"),
    retry: t("workout.retry"),
    backToTraining: t("workout.backToTraining"),
    stepsLabel: t("workout.stepsLabel"),
    setsLabel: t("workout.setsLabel"),
    finish: t("workout.finish"),
    finishConfirm: t("workout.finishConfirm"),
    finishYes: t("workout.finishYes"),
    finishNo: t("workout.finishNo"),
    weight: t("workout.weight"),
    reps: t("workout.reps"),
    weightDown: t("workout.weightDown", {
      step: formatDecimal(WEIGHT_STEP_KG),
    }),
    weightUp: t("workout.weightUp", { step: formatDecimal(WEIGHT_STEP_KG) }),
    repsDown: t("workout.repsDown"),
    repsUp: t("workout.repsUp"),
    viewTechnique: t("workout.viewTechnique"),
    done: logSetMutation.isPending ? t("workout.saving") : t("workout.done"),
    saveError: logSetMutation.isError ? t("workout.saveError") : null,
    rest: t("workout.rest"),
    restMinus: t("workout.restMinus", { step: REST_STEP_SECS }),
    restPlus: t("workout.restPlus", { step: REST_STEP_SECS }),
    restMinusLabel: t("workout.restMinusLabel", { step: REST_STEP_SECS }),
    restPlusLabel: t("workout.restPlusLabel", { step: REST_STEP_SECS }),
    skipRest: t("workout.skipRest"),
    enableReminder: t("workout.notification.enable"),
    finishing: t("workout.finishing"),
    completeError: t("workout.completeError"),
    completeRetry: t("workout.completeRetry"),
    completedTitle: t("workout.completedTitle"),
    home: t("workout.home"),
    another: t("workout.another"),
  }

  const reminderNext = view?.rest.next
  const reminder = useRestReminder({
    endsAt: phase === "rest" ? restEndsAt : null,
    title: t("workout.notification.title"),
    body: reminderNext
      ? t("workout.notification.next", {
          name: reminderNext.name,
          detail: reminderNext.detail,
        })
      : t("workout.notification.finish"),
    url: `/train/${sessionId}`,
  })

  return {
    text,
    view,
    phase,
    canAskReminder: reminder.canAsk,
    enableReminder: reminder.enable,
    isPending: sessionQuery.isPending,
    isError: sessionQuery.isError,
    canRetry: !isNotFound,
    retry,
    isSaving: logSetMutation.isPending,
    isCompleting: completeMutation.isPending,
    completeFailed: completeMutation.isError,
    confirmingFinish,
    askFinish,
    cancelFinish,
    confirmFinish,
    weightDown,
    weightUp,
    repsDown,
    repsUp,
    markDone,
    restMinus,
    restPlus,
    skipRest,
    complete,
  }
}
