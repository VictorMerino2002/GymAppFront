import type { ShareContent } from "@/application/ports/sharer"
import { useQuery } from "@tanstack/react-query"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import type { MouseEvent } from "react"
import { useLocation, useNavigate, useParams } from "react-router"
import type { ExerciseHistory } from "@/domain/entities/exercise_history"
import {
  dayKey,
  exerciseProgress,
  rangeStart,
} from "@/domain/entities/progress"
import type { PersonalRecord } from "@/domain/entities/profile"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { ApiError } from "@/infrastructure/http/api_error"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import {
  capitalize,
  formatDate,
  formatDecimal,
  formatNumber,
} from "@/infrastructure/ui/lib/format"

const HISTORY_SIZE = 5
const PROGRESS_WEEKS = 26

type BackState = { backTo?: string } | null

export function useExerciseDetailPage() {
  const { t } = useTranslation()
  const { exerciseId = "" } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const cameFromPage =
    location.key !== "default" && Boolean((location.state as BackState)?.backTo)
  const { data: profile } = useProfile()

  const exerciseQuery = useQuery({
    queryKey: queryKeys.exercise(exerciseId),
    queryFn: () => dependencies.getExerciseUseCase.execute(exerciseId),
  })

  const progressFrom = useMemo(() => rangeStart(PROGRESS_WEEKS, new Date()), [])
  const progressQuery = useQuery({
    queryKey: queryKeys.historyRange(dayKey(progressFrom), exerciseId),
    queryFn: () =>
      dependencies.listHistoryRangeUseCase.execute({
        from: progressFrom,
        to: new Date(),
        exerciseId,
      }),
  })
  const progressPoints = useMemo(
    () => exerciseProgress(progressQuery.data ?? []),
    [progressQuery.data]
  )

  const historyQuery = useQuery({
    queryKey: queryKeys.exerciseHistory(exerciseId),
    queryFn: () =>
      dependencies.listExerciseHistoryUseCase.execute({
        exerciseId,
        limit: HISTORY_SIZE,
      }),
  })

  const setLabel = (weight: number | null, reps: number | null) => {
    if (weight !== null && reps !== null) {
      return t("exercise.setValue", { weight: formatNumber(weight), reps })
    }
    if (reps !== null) {
      return t("exercise.repsOnly", { reps })
    }
    return weight !== null ? `${formatNumber(weight)} kg` : "—"
  }

  const toRecord = (record: PersonalRecord) => ({
    weight:
      record.weight_kg > 0
        ? `${formatNumber(record.weight_kg)} kg`
        : t("profile.records.bodyweight"),
    reps: `× ${record.reps}`,
  })

  const toHistoryEntry = (entry: ExerciseHistory) => ({
    id: entry.id,
    date: formatDate(entry.performed_at),
    value: setLabel(entry.weight_kg, entry.reps),
  })

  const exercise = exerciseQuery.data
  const historyItems = historyQuery.data?.items ?? []
  const lastEntry = historyItems[0]
  const record = profile?.personal_records[exerciseId]

  const shareText = (name: string) => {
    const muscle = exercise?.primary_muscles[0]
    const equipment = exercise?.equipment[0]
    return t("exercise.shareText", {
      summary: [
        name,
        muscle ? t(`muscles.${muscle}`) : null,
        equipment ? t(`equipment.${equipment}`) : null,
      ]
        .filter(Boolean)
        .join(" · "),
    })
  }

  const detail = exercise
    ? {
        share: {
          title: capitalize(exercise.name),
          text: shareText(capitalize(exercise.name)),
          url: `${window.location.origin}/exercises/${exercise.id}`,
        },
        name: capitalize(exercise.name),
        description: exercise.description,
        imageUrl: exercise.img_url,
        videoUrl: exercise.video_url,
        videoLabel: t("exercise.videoLabel", { name: exercise.name }),
        tags: [
          {
            id: exercise.category,
            label: t(`categories.${exercise.category}`),
            highlight: true,
          },
          ...exercise.equipment.map((equipment) => ({
            id: equipment,
            label: t(`equipment.${equipment}`),
            highlight: false,
          })),
        ],
        steps: exercise.instructions.map((instruction, index) => ({
          id: `${index}-${instruction}`,
          number: index + 1,
          text: instruction,
        })),
        primaryMuscles: exercise.primary_muscles.map((muscle) => ({
          id: muscle,
          label: t(`muscles.${muscle}`),
        })),
        secondaryMuscles: exercise.secondary_muscles.map((muscle) => ({
          id: muscle,
          label: t(`muscles.${muscle}`),
        })),
      }
    : null

  const retry = () => {
    void exerciseQuery.refetch()
  }

  const isNotFound =
    exerciseQuery.error instanceof ApiError &&
    (exerciseQuery.error.status === 404 || exerciseQuery.error.status === 400)

  const text = {
    back: (location.state as BackState)?.backTo
      ? t("common.back")
      : t("exercise.back"),
    loading: t("exercise.loading"),
    loadError: isNotFound ? t("exercise.notFound") : t("exercise.loadError"),
    retry: t("exercise.retry"),
    instructions: t("exercise.instructions"),
    progressTitle: t("progress.exerciseTitle"),
    progressEmpty: t("progress.exerciseEmpty"),
    muscles: t("exercise.muscles"),
    primaryMuscles: t("exercise.primaryMuscles"),
    secondaryMuscles: t("exercise.secondaryMuscles"),
    personalRecord: t("exercise.personalRecord"),
    noRecord: t("exercise.noRecord"),
    history: t("exercise.history"),
    noHistory: t("exercise.noHistory"),
  }

  const shareLink = (content: ShareContent) =>
    dependencies.shareLinkUseCase.execute(content)

  const latestPoint = progressPoints.at(-1)
  const firstPoint = progressPoints[0]
  const progress =
    progressPoints.length > 0 && latestPoint && firstPoint
      ? {
          points: progressPoints,
          metric:
            latestPoint.metric === "estimated_max"
              ? t("progress.metricEstimatedMax")
              : t("progress.metricReps"),
          change:
            progressPoints.length > 1
              ? t("progress.change", {
                  sign: latestPoint.value >= firstPoint.value ? "+" : "−",
                  value: formatDecimal(
                    Math.abs(latestPoint.value - firstPoint.value)
                  ),
                  unit: latestPoint.metric === "estimated_max" ? " kg" : "",
                })
              : t("progress.singleSession"),
        }
      : null

  return {
    text,
    exerciseId,
    progress,
    progressLoaded: progressQuery.isSuccess,
    shareLink,
    backTo: (location.state as BackState)?.backTo ?? "/exercises",
    goBack: (event: MouseEvent<HTMLAnchorElement>) => {
      if (cameFromPage) {
        event.preventDefault()
        void navigate(-1)
      }
    },
    detail,
    record: record ? toRecord(record) : null,
    history: historyItems.map(toHistoryEntry),
    isHistoryLoaded: historyQuery.isSuccess,
    lastSet: lastEntry
      ? {
          weight:
            lastEntry.weight_kg === null
              ? ""
              : formatDecimal(lastEntry.weight_kg),
          reps: lastEntry.reps === null ? "" : String(lastEntry.reps),
        }
      : null,
    isPending: exerciseQuery.isPending,
    isError: exerciseQuery.isError,
    canRetry: !isNotFound,
    retry,
  }
}
