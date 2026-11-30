import { useQueries, useQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { useParams } from "react-router"
import { canManageRoutine, type SessionRef } from "@/domain/entities/routine"
import type { Session } from "@/domain/entities/session"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { ApiError } from "@/infrastructure/http/api_error"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useFavorites } from "@/infrastructure/ui/hooks/use-favorites"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import { capitalize, pluralForm } from "@/infrastructure/ui/lib/format"

function isMissing(error: Error | null): boolean {
  return (
    error instanceof ApiError && (error.status === 404 || error.status === 400)
  )
}

export function useRoutineDetailPage() {
  const { t } = useTranslation()
  const { routineId = "" } = useParams()
  const { data: profile } = useProfile()
  const routineFavorites = useFavorites("routines")
  const sessionFavorites = useFavorites("sessions")

  const routineQuery = useQuery({
    queryKey: queryKeys.routine(routineId),
    queryFn: () => dependencies.getRoutineUseCase.execute(routineId),
  })

  const routine = routineQuery.data
  const refs = routine?.sessions ?? []

  const sessionQueries = useQueries({
    queries: refs.map((ref) => ({
      queryKey: queryKeys.session(ref.session_id),
      queryFn: () => dependencies.getSessionUseCase.execute(ref.session_id),
    })),
  })

  const exercisesSummary = (session: Session) =>
    session.exercises
      .map((exercise) =>
        t("routine.exerciseTarget", {
          name: capitalize(exercise.name),
          sets: exercise.sets,
          reps: exercise.reps,
        })
      )
      .join(" · ")

  const toSessionItem = (ref: SessionRef, index: number) => {
    const sessionQuery = sessionQueries[index]
    const session = sessionQuery?.data
    const isUnavailable = isMissing(sessionQuery?.error ?? null)
    const name = session?.name ?? ref.name

    return {
      id: `${index}-${ref.session_id}`,
      name,
      count: session
        ? t(`routine.exercises.${pluralForm(session.exercises.length)}`, {
            count: session.exercises.length,
          })
        : null,
      summary: session
        ? exercisesSummary(session)
        : isUnavailable
          ? t("routine.sessionUnavailable")
          : sessionQuery?.isError
            ? t("routine.sessionLoadError")
            : t("routine.sessionLoading"),
      canStart: session !== undefined && session.exercises.length > 0,
      startTo: `/entrenar/${ref.session_id}`,
      startLabel: t("routine.start"),
      startAriaLabel: t("routine.startSession", { name }),
      favorite: {
        pressed: sessionFavorites.isFavorite(ref.session_id),
        label: t("favorites.toggle", { name }),
        disabled: !sessionFavorites.isReady || isUnavailable,
        toggle: () => sessionFavorites.toggle(ref.session_id),
      },
    }
  }

  const detail = routine
    ? {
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
          routine.author.user_id === profile?.id
            ? t("routines.byYou")
            : t("routines.byAuthor", { name: routine.author.user_name }),
        ],
        favorite: {
          pressed: routineFavorites.isFavorite(routine.id),
          label: t("favorites.toggle", { name: routine.title }),
          disabled: !routineFavorites.isReady,
          toggle: () => routineFavorites.toggle(routine.id),
        },
        sessions: refs.map(toSessionItem),
        edit:
          profile && canManageRoutine(routine, profile.id, profile.role)
            ? {
                to: `/rutinas/${routine.id}/editar`,
                label: t("routine.edit"),
                ariaLabel: t("routine.editRoutine", { name: routine.title }),
              }
            : null,
      }
    : null

  const retry = () => {
    void routineQuery.refetch()
  }

  const isNotFound = isMissing(routineQuery.error)

  const text = {
    back: t("routine.back"),
    loading: t("routine.loading"),
    loadError: isNotFound ? t("routine.notFound") : t("routine.loadError"),
    retry: t("routine.retry"),
    sessionsTitle: t("routine.sessionsTitle"),
    emptySessions: t("routine.emptySessions"),
  }

  return {
    text,
    detail,
    isPending: routineQuery.isPending,
    isError: routineQuery.isError,
    canRetry: !isNotFound,
    retry,
  }
}
