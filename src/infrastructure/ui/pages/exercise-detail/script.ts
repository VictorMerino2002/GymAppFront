import { useQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { useLocation, useParams } from "react-router"
import type { ExerciseHistory } from "@/domain/entities/exercise_history"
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

type BackState = { backTo?: string } | null

export function useExerciseDetailPage() {
  const { t } = useTranslation()
  const { exerciseId = "" } = useParams()
  const location = useLocation()
  const { data: profile } = useProfile()

  const exerciseQuery = useQuery({
    queryKey: queryKeys.exercise(exerciseId),
    queryFn: () => dependencies.getExerciseUseCase.execute(exerciseId),
  })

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
    weight: formatNumber(record.weight_kg),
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

  const detail = exercise
    ? {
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
    back: t("exercise.back"),
    loading: t("exercise.loading"),
    loadError: isNotFound ? t("exercise.notFound") : t("exercise.loadError"),
    retry: t("exercise.retry"),
    instructions: t("exercise.instructions"),
    muscles: t("exercise.muscles"),
    primaryMuscles: t("exercise.primaryMuscles"),
    secondaryMuscles: t("exercise.secondaryMuscles"),
    personalRecord: t("exercise.personalRecord"),
    noRecord: t("exercise.noRecord"),
    history: t("exercise.history"),
    noHistory: t("exercise.noHistory"),
  }

  return {
    text,
    exerciseId,
    backTo: (location.state as BackState)?.backTo ?? "/ejercicios",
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
