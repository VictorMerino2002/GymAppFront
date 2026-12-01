import { useInfiniteQuery } from "@tanstack/react-query"
import { useState, type ChangeEvent } from "react"
import { useTranslation } from "react-i18next"
import type { Exercise, ExerciseFilters } from "@/domain/entities/exercise"
import { EQUIPMENT, isEquipment } from "@/domain/value_objects/equipment"
import { isMuscle, MUSCLES } from "@/domain/value_objects/muscle"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useDebouncedValue } from "@/infrastructure/ui/hooks/use-debounced-value"
import { capitalize } from "@/infrastructure/ui/lib/format"

const PAGE_SIZE = 24
const SEARCH_DELAY_MS = 300

export type ExercisePickerProps = {
  addedIds: string[]
  onPick: (exercise: Exercise) => void
}

function byLabel(a: { label: string }, b: { label: string }) {
  return a.label.localeCompare(b.label)
}

export function useExercisePicker({ addedIds, onPick }: ExercisePickerProps) {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<ExerciseFilters>({})
  const [search, setSearch] = useState("")
  const name = useDebouncedValue(search.trim(), SEARCH_DELAY_MS)
  const query = { ...filters, name: name || undefined }

  const results = useInfiniteQuery({
    queryKey: queryKeys.exercises(query),
    queryFn: ({ pageParam }) =>
      dependencies.listExercisesUseCase.execute({
        ...query,
        cursor: pageParam,
        limit: PAGE_SIZE,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
  })

  const muscleOptions = MUSCLES.map((muscle) => ({
    value: muscle,
    label: t(`muscles.${muscle}`),
  })).sort(byLabel)

  const equipmentOptions = EQUIPMENT.map((equipment) => ({
    value: equipment,
    label: t(`equipment.${equipment}`),
  })).sort(byLabel)

  const onMuscleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value
    setFilters((previous) => ({
      ...previous,
      muscle: isMuscle(value) ? value : undefined,
    }))
  }

  const onEquipmentChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value
    setFilters((previous) => ({
      ...previous,
      equipment: isEquipment(value) ? value : undefined,
    }))
  }

  const onSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value)
  }

  const added = new Set(addedIds)

  const toItem = (exercise: Exercise) => {
    const name = capitalize(exercise.name)
    const muscle = exercise.primary_muscles[0]
    const equipment = exercise.equipment[0]
    return {
      id: exercise.id,
      name,
      imageUrl: exercise.img_url,
      summary: [
        muscle ? t(`muscles.${muscle}`) : null,
        equipment ? t(`equipment.${equipment}`) : null,
      ]
        .filter(Boolean)
        .join(" · "),
      isAdded: added.has(exercise.id),
      addedSummary: t("exercisePicker.added"),
      addLabel: t("exercisePicker.add"),
      addAriaLabel: t("exercisePicker.addExercise", { name }),
      add: () => onPick(exercise),
    }
  }

  const items = (results.data?.pages ?? [])
    .flatMap((page) => page.items)
    .map(toItem)

  const loadMore = () => {
    void results.fetchNextPage()
  }

  const retry = () => {
    void results.refetch()
  }

  const text = {
    title: t("exercisePicker.title"),
    searchLabel: t("exercises.searchLabel"),
    searchPlaceholder: t("exercises.searchPlaceholder"),
    muscleLabel: t("exercises.muscleLabel"),
    allMuscles: t("exercises.allMuscles"),
    equipmentLabel: t("exercises.equipmentLabel"),
    allEquipment: t("exercises.allEquipment"),
    loading: t("exercises.loading"),
    loadError: t("exercises.loadError"),
    retry: t("exercises.retry"),
    empty: t("exercises.empty"),
    loadMore: results.isFetchingNextPage
      ? t("exercises.loadingMore")
      : t("exercises.loadMore"),
  }

  return {
    text,
    search,
    onSearchChange,
    muscleOptions,
    equipmentOptions,
    selectedMuscle: filters.muscle ?? "",
    selectedEquipment: filters.equipment ?? "",
    onMuscleChange,
    onEquipmentChange,
    items,
    isPending: results.isPending,
    isError: results.isError,
    isEmpty: results.isSuccess && items.length === 0,
    hasMore: results.hasNextPage,
    isLoadingMore: results.isFetchingNextPage,
    loadMore,
    retry,
  }
}
