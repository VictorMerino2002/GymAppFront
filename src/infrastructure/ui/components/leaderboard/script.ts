import { useQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { avatarFor } from "@/infrastructure/ui/components/avatar/script"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { formatNumber, pluralForm } from "@/infrastructure/ui/lib/format"

export type LeaderboardProps = {
  limit?: number
}

export function useLeaderboard({ limit }: LeaderboardProps) {
  const { t } = useTranslation()

  const query = useQuery({
    queryKey: queryKeys.leaderboard,
    queryFn: () => dependencies.getLeaderboardUseCase.execute(),
  })

  const entries = query.data ?? []
  const me = entries.find((entry) => entry.is_me)
  const visible = limit ? entries.slice(0, limit) : entries
  const shown =
    me && limit && !visible.includes(me) ? [...visible, me] : visible

  const rows = shown.map((entry) => ({
    id: entry.user_id,
    to: entry.is_me ? "/perfil" : `/usuarios/${entry.user_id}`,
    rank: entry.rank,
    medal: entry.rank <= 3 ? entry.rank : null,
    isMe: entry.is_me,
    avatar: avatarFor(entry),
    name: entry.is_me ? t("social.leaderboard.you") : entry.username,
    level: t("social.leaderboard.level", { level: entry.level }),
    streak:
      entry.streak_weeks > 0
        ? t(`social.leaderboard.streak.${pluralForm(entry.streak_weeks)}`, {
            count: entry.streak_weeks,
          })
        : null,
    xp: t("social.leaderboard.xp", { xp: formatNumber(entry.xp) }),
  }))

  return {
    rows,
    isPending: query.isPending,
    isError: query.isError,
    hasFriends: entries.length > 1,
    retry: () => {
      void query.refetch()
    },
    text: {
      loading: t("social.leaderboard.loading"),
      loadError: t("social.leaderboard.loadError"),
      retry: t("social.retry"),
      alone: t("social.leaderboard.alone"),
    },
  }
}
