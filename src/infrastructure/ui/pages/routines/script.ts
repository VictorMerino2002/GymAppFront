import { useInfiniteQuery } from "@tanstack/react-query"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import type { Routine } from "@/domain/entities/routine"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import type { RoutineCardData } from "@/infrastructure/ui/components/routine-card/script"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { weekProgress } from "@/domain/entities/active_routine"
import { useActiveRoutine } from "@/infrastructure/ui/hooks/use-active-routine"
import { useFavorites } from "@/infrastructure/ui/hooks/use-favorites"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import { pluralForm } from "@/infrastructure/ui/lib/format"

const PAGE_SIZE = 20

type Scope = "explore" | "mine" | "favorites"

function fetchRoutines(scope: Scope, authorId: string | undefined) {
  return (cursor: string | undefined) => {
    if (scope === "favorites") {
      return dependencies.listFavoriteRoutinesUseCase.execute({
        cursor,
        limit: PAGE_SIZE,
      })
    }
    return dependencies.listRoutinesUseCase.execute({
      authorId: scope === "mine" ? authorId : undefined,
      cursor,
      limit: PAGE_SIZE,
    })
  }
}

export function useRoutinesPage() {
  const { t } = useTranslation()
  const { data: profile } = useProfile()
  const favorites = useFavorites("routines")
  const { active } = useActiveRoutine()
  const [scope, setScope] = useState<Scope>("explore")

  const authorId = profile?.id
  const scopes: Scope[] = ["explore", "mine", "favorites"]

  const query = useInfiniteQuery({
    queryKey: queryKeys.routines(
      scope,
      scope === "mine" ? authorId : undefined
    ),
    queryFn: ({ pageParam }) => fetchRoutines(scope, authorId)(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
    enabled: scope !== "mine" || authorId !== undefined,
  })

  const tabs = scopes.map((id) => ({
    id,
    label: t(`routines.tabs.${id}`),
    selected: id === scope,
    select: () => setScope(id),
  }))

  const toCard = (routine: Routine): RoutineCardData => ({
    id: routine.id,
    to: `/rutinas/${routine.id}`,
    title: routine.title,
    description: routine.description,
    level: {
      id: routine.level,
      label: t(`routines.levels.${routine.level}`),
    },
    meta: [
      t(`routines.weeks.${pluralForm(routine.duration_weeks)}`, {
        count: routine.duration_weeks,
      }),
      t(`routines.sessions.${pluralForm(routine.sessions.length)}`, {
        count: routine.sessions.length,
      }),
      routine.author.user_id === authorId
        ? t("routines.byYou")
        : t("routines.byAuthor", { name: routine.author.user_name }),
    ],
    favorite: {
      pressed: favorites.isFavorite(routine.id),
      label: t("favorites.toggle", { name: routine.title }),
      disabled: !favorites.isReady,
      toggle: () => favorites.toggle(routine.id),
    },
  })

  const cards = (query.data?.pages ?? [])
    .flatMap((page) => page.items)
    .map(toCard)

  const activeBanner = active
    ? {
        label: t("routines.active.label"),
        title: active.routine.title,
        status: active.finished
          ? t("routines.active.finished")
          : t("routines.active.week", {
              current: active.current_week,
              total: active.total_weeks,
            }),
        progress: active.finished ? 100 : weekProgress(active),
        next: active.next_session
          ? t("routines.active.next", { name: active.next_session.name })
          : null,
        startTo: active.next_session
          ? `/entrenar/${active.next_session.session_id}`
          : null,
        startLabel: t("routines.active.start"),
        viewTo: `/rutinas/${active.routine.id}`,
        viewLabel: t("routines.active.view"),
      }
    : null

  const loadMore = () => {
    void query.fetchNextPage()
  }

  const retry = () => {
    void query.refetch()
  }

  const text = {
    title: t("routines.title"),
    subtitle: t("routines.subtitle"),
    create: t("routines.create"),
    tabsLabel: t("routines.tabsLabel"),
    loading: t("routines.loading"),
    loadError: t("routines.loadError"),
    retry: t("routines.retry"),
    empty: t(`routines.empty.${scope}`),
    loadMore: t("routines.loadMore"),
  }

  return {
    text,
    tabs,
    activeBanner,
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
