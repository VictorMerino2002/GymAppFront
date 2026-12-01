import { useInfiniteQuery } from "@tanstack/react-query"
import { useEffect, useState, type ChangeEvent } from "react"
import { useTranslation } from "react-i18next"
import { useLocation, useSearchParams } from "react-router"
import type { Exercise, ExerciseFilters } from "@/domain/entities/exercise"
import { EQUIPMENT, isEquipment } from "@/domain/value_objects/equipment"
import {
  EXERCISE_CATEGORIES,
  isExerciseCategory,
} from "@/domain/value_objects/exercise_category"
import { isMuscle, MUSCLES } from "@/domain/value_objects/muscle"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import type { ExerciseCardData } from "@/infrastructure/ui/components/exercise-card/script"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useDebouncedValue } from "@/infrastructure/ui/hooks/use-debounced-value"
import { capitalize } from "@/infrastructure/ui/lib/format"

const PAGE_SIZE = 24
const SEARCH_DELAY_MS = 300

type FilterKey = keyof ExerciseFilters

function byLabel(a: { label: string }, b: { label: string }) {
  return a.label.localeCompare(b.label)
}

export function useExercisesPage() {
  const { t } = useTranslation()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  const nameParam = searchParams.get("q") ?? ""
  const [search, setSearch] = useState(nameParam)
  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DELAY_MS)

  useEffect(() => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (debouncedSearch) {
          next.set("q", debouncedSearch)
        } else {
          next.delete("q")
        }
        return next
      },
      { replace: true }
    )
  }, [debouncedSearch, setSearchParams])

  const categoryParam = searchParams.get("category")
  const muscleParam = searchParams.get("muscle")
  const equipmentParam = searchParams.get("equipment")

  const filters: ExerciseFilters = {
    name: nameParam || undefined,
    category: isExerciseCategory(categoryParam) ? categoryParam : undefined,
    muscle: isMuscle(muscleParam) ? muscleParam : undefined,
    equipment: isEquipment(equipmentParam) ? equipmentParam : undefined,
  }

  const query = useInfiniteQuery({
    queryKey: queryKeys.exercises(filters),
    queryFn: ({ pageParam }) =>
      dependencies.listExercisesUseCase.execute({
        ...filters,
        cursor: pageParam,
        limit: PAGE_SIZE,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
  })

  const updateFilter = (key: FilterKey, value: string | undefined) => {
    const next = new URLSearchParams(window.location.search)
    if (value) {
      next.set(key, value)
    } else {
      next.delete(key)
    }
    setSearchParams(next, { replace: true })
  }

  const categories = [
    {
      id: "all",
      label: t("exercises.allCategories"),
      selected: filters.category === undefined,
      select: () => updateFilter("category", undefined),
    },
    ...EXERCISE_CATEGORIES.map((category) => ({
      id: category,
      label: t(`categories.${category}`),
      selected: filters.category === category,
      select: () => updateFilter("category", category),
    })),
  ]

  const muscleOptions = MUSCLES.map((muscle) => ({
    value: muscle,
    label: t(`muscles.${muscle}`),
  })).sort(byLabel)

  const equipmentOptions = EQUIPMENT.map((equipment) => ({
    value: equipment,
    label: t(`equipment.${equipment}`),
  })).sort(byLabel)

  const onMuscleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    updateFilter("muscle", event.target.value)
  }

  const onEquipmentChange = (event: ChangeEvent<HTMLSelectElement>) => {
    updateFilter("equipment", event.target.value)
  }

  const onSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value)
  }

  const clearSearch = () => {
    setSearch("")
  }

  const clearFilters = () => {
    setSearch("")
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  const backTo = `${location.pathname}${location.search}`

  const toCard = (exercise: Exercise): ExerciseCardData => {
    const muscle = exercise.primary_muscles[0]
    const equipment = exercise.equipment[0]
    return {
      id: exercise.id,
      to: `/ejercicios/${exercise.id}`,
      linkState: { backTo },
      name: capitalize(exercise.name),
      category: t(`categories.${exercise.category}`),
      summary: [
        muscle ? t(`muscles.${muscle}`) : null,
        equipment ? t(`equipment.${equipment}`) : null,
      ]
        .filter(Boolean)
        .join(" · "),
      imageUrl: exercise.img_url,
    }
  }

  const cards = (query.data?.pages ?? [])
    .flatMap((page) => page.items)
    .map(toCard)

  const loadMore = () => {
    void query.fetchNextPage()
  }

  const retry = () => {
    void query.refetch()
  }

  const text = {
    title: t("exercises.title"),
    subtitle: t("exercises.subtitle"),
    filtersLabel: t("exercises.filtersLabel"),
    searchLabel: t("exercises.searchLabel"),
    searchPlaceholder: t("exercises.searchPlaceholder"),
    searchClear: t("exercises.searchClear"),
    categoryLabel: t("exercises.categoryLabel"),
    muscleLabel: t("exercises.muscleLabel"),
    allMuscles: t("exercises.allMuscles"),
    equipmentLabel: t("exercises.equipmentLabel"),
    allEquipment: t("exercises.allEquipment"),
    loading: t("exercises.loading"),
    loadError: t("exercises.loadError"),
    retry: t("exercises.retry"),
    empty: filters.name
      ? t("exercises.emptySearch", { name: filters.name })
      : t("exercises.empty"),
    clearFilters: t("exercises.clearFilters"),
    loadMore: query.isFetchingNextPage
      ? t("exercises.loadingMore")
      : t("exercises.loadMore"),
  }

  return {
    text,
    search,
    onSearchChange,
    clearSearch,
    categories,
    muscleOptions,
    equipmentOptions,
    selectedMuscle: filters.muscle ?? "",
    selectedEquipment: filters.equipment ?? "",
    onMuscleChange,
    onEquipmentChange,
    hasFilters: Object.values(filters).some(Boolean),
    clearFilters,
    cards,
    isPending: query.isPending,
    isError: query.isError,
    isEmpty: query.isSuccess && cards.length === 0,
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    loadMore,
    retry,
  }
}
