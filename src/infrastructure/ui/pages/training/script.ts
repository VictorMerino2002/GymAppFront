import { useInfiniteQuery, useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import {
  canManageSession,
  totalSets,
  type Session,
} from "@/domain/entities/session"
import type { Workout } from "@/domain/entities/workout"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import type { SessionCardData } from "@/infrastructure/ui/components/session-card/script"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useActiveRoutine } from "@/infrastructure/ui/hooks/use-active-routine"
import { useFavorites } from "@/infrastructure/ui/hooks/use-favorites"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import { pluralForm } from "@/infrastructure/ui/lib/format"

const PAGE_SIZE = 20
const SCOPES = ["mine", "favorites", "explore"] as const
const MAX_MUSCLES = 4

type Scope = (typeof SCOPES)[number]

function fetchSessions(scope: Scope, authorId: string | undefined) {
  return (cursor: string | undefined) => {
    if (scope === "favorites") {
      return dependencies.listFavoriteSessionsUseCase.execute({
        cursor,
        limit: PAGE_SIZE,
      })
    }
    return dependencies.listSessionsUseCase.execute({
      authorId: scope === "mine" ? authorId : undefined,
      cursor,
      limit: PAGE_SIZE,
    })
  }
}

function readActiveWorkout(): Workout | null {
  const workout = dependencies.workoutStorage.load()
  return workout && workout.phase !== "done" ? workout : null
}

export function useTrainingPage() {
  const { t } = useTranslation()
  const { data: profile } = useProfile()
  const [scope, setScope] = useState<Scope>("mine")
  const [activeWorkout, setActiveWorkout] = useState(readActiveWorkout)
  const favorites = useFavorites("sessions")

  const authorId = profile?.id

  const query = useInfiniteQuery({
    queryKey: queryKeys.sessions(
      scope,
      scope === "mine" ? authorId : undefined
    ),
    queryFn: ({ pageParam }) => fetchSessions(scope, authorId)(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
    enabled: scope !== "mine" || authorId !== undefined,
  })

  const { active: activeRoutine } = useActiveRoutine()
  const nextRef = activeRoutine?.next_session ?? null

  const nextSessionQuery = useQuery({
    queryKey: queryKeys.session(nextRef?.session_id ?? ""),
    queryFn: () =>
      dependencies.getSessionUseCase.execute(nextRef?.session_id ?? ""),
    enabled: nextRef !== null,
  })

  const activeSessionQuery = useQuery({
    queryKey: queryKeys.session(activeWorkout?.sessionId ?? ""),
    queryFn: () =>
      dependencies.getSessionUseCase.execute(activeWorkout?.sessionId ?? ""),
    enabled: activeWorkout !== null,
  })

  const tabs = SCOPES.map((id) => ({
    id,
    label: t(`training.tabs.${id}`),
    selected: id === scope,
    select: () => setScope(id),
  }))

  const summarize = (session: Session) =>
    t("training.sessionSummary", {
      exercises: t(
        `training.exercisesCount.${pluralForm(session.exercises.length)}`,
        { count: session.exercises.length }
      ),
      sets: t(`training.setsCount.${pluralForm(totalSets(session))}`, {
        count: totalSets(session),
      }),
    })

  const toCard = (session: Session): SessionCardData => ({
    id: session.id,
    name: session.name,
    to: `/sesiones/${session.id}`,
    summary: summarize(session),
    author:
      session.author.user_id === authorId
        ? t("training.byYou")
        : t("training.byAuthor", { name: session.author.user_name }),
    muscles: session.muscles.slice(0, MAX_MUSCLES).map((muscle) => ({
      id: muscle,
      label: t(`muscles.${muscle}`),
    })),
    startTo: `/entrenar/${session.id}`,
    startLabel: t("training.start"),
    favorite: {
      pressed: favorites.isFavorite(session.id),
      label: t("favorites.toggle", { name: session.name }),
      disabled: !favorites.isReady,
      toggle: () => favorites.toggle(session.id),
    },
    edit:
      profile && canManageSession(session, profile.id, profile.role)
        ? {
            to: `/sesiones/${session.id}/editar`,
            label: t("training.edit"),
            ariaLabel: t("training.editSession", { name: session.name }),
          }
        : null,
  })

  const cards = (query.data?.pages ?? [])
    .flatMap((page) => page.items)
    .map(toCard)

  const activeSession = activeSessionQuery.data
  const resume =
    activeWorkout && activeSession
      ? {
          name: activeSession.name,
          detail: t("training.resumeDetail", {
            current: Math.min(
              activeWorkout.exerciseIndex + 1,
              activeSession.exercises.length
            ),
            total: activeSession.exercises.length,
            sets: activeWorkout.setsDone,
          }),
          to: `/entrenar/${activeSession.id}`,
        }
      : null

  const nextSession = nextSessionQuery.data
  const next =
    activeRoutine && nextRef && activeWorkout?.sessionId !== nextRef.session_id
      ? {
          eyebrow: t("training.next.eyebrow", {
            routine: activeRoutine.routine.title,
          }),
          week: activeRoutine.finished
            ? t("routines.active.finished")
            : t("training.next.week", {
                current: activeRoutine.current_week,
                total: activeRoutine.total_weeks,
              }),
          name: nextSession?.name ?? nextRef.name,
          summary: nextSession ? summarize(nextSession) : null,
          muscles: (nextSession?.muscles ?? [])
            .slice(0, MAX_MUSCLES)
            .map((muscle) => ({ id: muscle, label: t(`muscles.${muscle}`) })),
          startTo: `/entrenar/${nextRef.session_id}`,
          startLabel: t("training.start"),
          startAriaLabel: t("training.next.startSession", {
            name: nextSession?.name ?? nextRef.name,
          }),
          detailTo: `/sesiones/${nextRef.session_id}`,
          detailLabel: t("training.next.viewSession"),
          routineTo: `/rutinas/${activeRoutine.routine.id}`,
        }
      : null

  const discard = () => {
    dependencies.workoutStorage.clear()
    setActiveWorkout(null)
  }

  const loadMore = () => {
    void query.fetchNextPage()
  }

  const retry = () => {
    void query.refetch()
  }

  const text = {
    title: t("training.title"),
    subtitle: t("training.subtitle"),
    newSession: t("training.newSession"),
    resumeTitle: t("training.resumeTitle"),
    resume: t("training.resume"),
    discard: t("training.discard"),
    tabsLabel: t("training.tabsLabel"),
    loading: t("training.loading"),
    loadError: t("training.loadError"),
    retry: t("training.retry"),
    empty: t(`training.empty.${scope}`),
    loadMore: t("training.loadMore"),
  }

  return {
    text,
    tabs,
    cards,
    resume,
    next,
    discard,
    isPending: query.isPending,
    isError: query.isError,
    isEmpty: query.isSuccess && cards.length === 0,
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    loadMore,
    retry,
  }
}
