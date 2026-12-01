import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useParams } from "react-router"
import { friendshipState } from "@/domain/entities/social"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { ApiError } from "@/infrastructure/http/api_error"
import { avatarFor } from "@/infrastructure/ui/components/avatar/script"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useFriendshipActions } from "@/infrastructure/ui/hooks/use-friendship-actions"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import { formatNumber, pluralForm } from "@/infrastructure/ui/lib/format"
import { describeLastWorkoutDay } from "@/infrastructure/ui/lib/last-workout"

export function useUserProfilePage() {
  const { t } = useTranslation()
  const { userId = "" } = useParams()
  const { data: me } = useProfile()
  const actions = useFriendshipActions()
  const [confirmingRemove, setConfirmingRemove] = useState(false)

  const query = useQuery({
    queryKey: queryKeys.user(userId),
    queryFn: () => dependencies.getUserProfileUseCase.execute(userId),
  })

  const user = query.data
  const isMe = user?.is_me === true || me?.id === userId
  const state = friendshipState(user?.friendship ?? null)
  const busy = actions.pendingUserId === userId

  const friendship = {
    state,
    busy,
    send: () => actions.send(userId),
    accept: () => actions.accept(userId),
    remove: () => {
      setConfirmingRemove(false)
      actions.remove(userId)
    },
    confirmingRemove,
    askRemove: () => setConfirmingRemove(true),
    cancelRemove: () => setConfirmingRemove(false),
    error: actions.failedUserId === userId ? t("social.actionError") : null,
  }

  const hero = user
    ? {
        avatar: avatarFor(user),
        username: user.username,
        level: t("profile.level", { level: user.level }),
        xp: t("social.leaderboard.xp", { xp: formatNumber(user.xp) }),
      }
    : null

  const stats = user
    ? [
        {
          id: "sessions",
          label: t("profile.stats.sessions"),
          value: formatNumber(user.sessions_done),
          accent: false,
        },
        {
          id: "sets",
          label: t("profile.stats.sets"),
          value: formatNumber(user.exercises_done),
          accent: false,
        },
        {
          id: "streak",
          label: t("profile.stats.streak"),
          value: t(`profile.stats.weeks.${pluralForm(user.streak_weeks)}`, {
            count: user.streak_weeks,
          }),
          accent: user.streak_weeks > 0,
        },
        {
          id: "last",
          label: t("profile.stats.lastWorkout"),
          value: describeLastWorkoutDay(t, user.last_workout_date),
          accent: false,
        },
      ]
    : []

  const isNotFound =
    query.error instanceof ApiError &&
    (query.error.status === 404 || query.error.status === 400)

  return {
    isMe,
    isPending: query.isPending,
    isError: query.isError,
    canRetry: !isNotFound,
    retry: () => {
      void query.refetch()
    },
    hero,
    stats,
    friendship,
    records: user?.personal_records ?? null,
    text: {
      back: t("social.title"),
      loading: t("social.profile.loading"),
      loadError: isNotFound
        ? t("social.profile.notFound")
        : t("social.profile.loadError"),
      retry: t("social.retry"),
      statsLabel: t("profile.stats.label"),
      add: t("social.profile.add"),
      sent: t("social.profile.sent"),
      cancel: t("social.requests.cancel"),
      accept: t("social.requests.accept"),
      reject: t("social.requests.reject"),
      incoming: t("social.profile.incoming"),
      friends: t("social.profile.friends"),
      remove: t("social.profile.remove"),
      removeConfirm: t("social.profile.removeConfirm"),
      removeYes: t("social.profile.removeYes"),
      keep: t("social.profile.keep"),
      recordsTitle: t("profile.records.title"),
      recordsHidden: t("social.profile.recordsHidden"),
    },
  }
}
