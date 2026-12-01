import { useQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { useLocation, useNavigate, useParams } from "react-router"
import type { MouseEvent } from "react"
import type { ShareContent } from "@/application/ports/sharer"
import { canManageSession, totalSets } from "@/domain/entities/session"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { ApiError } from "@/infrastructure/http/api_error"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useFavorites } from "@/infrastructure/ui/hooks/use-favorites"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import {
  capitalize,
  formatDuration,
  pluralForm,
} from "@/infrastructure/ui/lib/format"

export function useSessionDetailPage() {
  const { t } = useTranslation()
  const { sessionId = "" } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const canGoBack = location.key !== "default"
  const { data: profile } = useProfile()
  const favorites = useFavorites("sessions")

  const query = useQuery({
    queryKey: queryKeys.session(sessionId),
    queryFn: () => dependencies.getSessionUseCase.execute(sessionId),
  })

  const session = query.data

  const detail = session
    ? (() => {
        const exercisesCount = t(
          `training.exercisesCount.${pluralForm(session.exercises.length)}`,
          { count: session.exercises.length }
        )
        const setsCount = t(
          `training.setsCount.${pluralForm(totalSets(session))}`,
          { count: totalSets(session) }
        )
        return {
          name: session.name,
          meta: [
            exercisesCount,
            setsCount,
            session.author.user_id === profile?.id
              ? t("training.byYou")
              : t("training.byAuthor", { name: session.author.user_name }),
          ],
          muscles: session.muscles.map((muscle) => ({
            id: muscle,
            label: t(`muscles.${muscle}`),
          })),
          exercises: session.exercises.map((exercise, index) => ({
            id: `${index}-${exercise.exercise_id}`,
            number: index + 1,
            to: `/ejercicios/${exercise.exercise_id}`,
            name: capitalize(exercise.name),
            target: t("sessionDetail.target", {
              sets: exercise.sets,
              reps: exercise.reps,
            }),
            rest: t("sessionDetail.rest", {
              rest: formatDuration(exercise.rest_secs),
            }),
          })),
          startTo: `/entrenar/${session.id}`,
          canStart: session.exercises.length > 0,
          edit:
            profile && canManageSession(session, profile.id, profile.role)
              ? {
                  to: `/sesiones/${session.id}/editar`,
                  label: t("training.edit"),
                  ariaLabel: t("training.editSession", { name: session.name }),
                }
              : null,
          favorite: {
            pressed: favorites.isFavorite(session.id),
            label: t("favorites.toggle", { name: session.name }),
            disabled: !favorites.isReady,
            toggle: () => favorites.toggle(session.id),
          },
          share: {
            title: session.name,
            text: t("sessionDetail.shareText", {
              name: session.name,
              exercises: exercisesCount,
              sets: setsCount,
            }),
            url: `${window.location.origin}/sesiones/${session.id}`,
          },
        }
      })()
    : null

  const isNotFound =
    query.error instanceof ApiError &&
    (query.error.status === 404 || query.error.status === 400)

  const shareLink = (content: ShareContent) =>
    dependencies.shareLinkUseCase.execute(content)

  return {
    detail,
    shareLink,
    exerciseLinkState: { backTo: location.pathname },
    goBack: (event: MouseEvent<HTMLAnchorElement>) => {
      if (canGoBack) {
        event.preventDefault()
        void navigate(-1)
      }
    },
    isPending: query.isPending,
    isError: query.isError,
    canRetry: !isNotFound,
    retry: () => {
      void query.refetch()
    },
    text: {
      back: canGoBack ? t("common.back") : t("sessionDetail.back"),
      loading: t("workout.loading"),
      loadError: isNotFound ? t("workout.notFound") : t("workout.loadError"),
      retry: t("workout.retry"),
      exercisesTitle: t("sessionDetail.exercisesTitle"),
      start: t("sessionDetail.start"),
      empty: t("sessionDetail.empty"),
    },
  }
}
