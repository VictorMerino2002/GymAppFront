import { useQueries } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import type { PersonalRecord } from "@/domain/entities/profile"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import {
  capitalize,
  formatDay,
  formatNumber,
} from "@/infrastructure/ui/lib/format"

type RecordEntry = [string, PersonalRecord]

export type RecordsTableProps = {
  records: Record<string, PersonalRecord>
}

function byMostRecent([, a]: RecordEntry, [, b]: RecordEntry): number {
  return (b.achieved_at ?? "").localeCompare(a.achieved_at ?? "")
}

export function useRecordsTable({ records }: RecordsTableProps) {
  const { t } = useTranslation()
  const entries = Object.entries(records).sort(byMostRecent)

  const unnamed = entries
    .filter(([, record]) => !record.exercise_name)
    .map(([exerciseId]) => exerciseId)

  const nameQueries = useQueries({
    queries: unnamed.map((exerciseId) => ({
      queryKey: queryKeys.exercise(exerciseId),
      queryFn: () => dependencies.getExerciseUseCase.execute(exerciseId),
      staleTime: Infinity,
    })),
  })

  const fallbackNames = new Map(
    unnamed.map((exerciseId, index) => [
      exerciseId,
      nameQueries[index]?.data?.name,
    ])
  )

  const rows = entries.map(([exerciseId, record]) => ({
    id: exerciseId,
    to: `/ejercicios/${exerciseId}`,
    name: capitalize(
      record.exercise_name ??
        fallbackNames.get(exerciseId) ??
        t("profile.records.unknownExercise")
    ),
    weight:
      record.weight_kg > 0
        ? `${formatNumber(record.weight_kg)} kg`
        : t("profile.records.bodyweight"),
    reps: String(record.reps),
    date: record.achieved_at ? formatDay(record.achieved_at) : "—",
  }))

  return {
    rows,
    text: {
      empty: t("profile.records.empty"),
      exercise: t("profile.records.exercise"),
      weight: t("profile.records.weight"),
      reps: t("profile.records.reps"),
      date: t("profile.records.date"),
    },
  }
}
