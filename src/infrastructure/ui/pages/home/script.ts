import { useTranslation } from "react-i18next"
import { levelProgress } from "@/domain/entities/profile"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import { formatNumber } from "@/infrastructure/ui/lib/format"

export function useHomePage() {
  const { t } = useTranslation()
  const { data: profile, isPending, isError, refetch } = useProfile()

  const summary = profile
    ? {
        greeting: t("home.greeting", { name: profile.username }),
        level: t("home.level", { level: profile.stats.level }),
        progressLabel: t("home.progressLabel", {
          level: profile.stats.level + 1,
        }),
        progress: levelProgress(profile.stats),
        xp: t("home.xp", {
          current: formatNumber(profile.stats.xp),
          next: formatNumber(profile.stats.next_level_xp),
        }),
        stats: [
          {
            id: "sessions",
            label: t("home.stats.sessions"),
            value: formatNumber(profile.stats.sessions_done),
            highlight: false,
          },
          {
            id: "exercises",
            label: t("home.stats.exercises"),
            value: formatNumber(profile.stats.exercises_done),
            highlight: false,
          },
          {
            id: "streak",
            label: t("home.stats.streak"),
            value: t("home.streakValue", { count: profile.stats.streak_weeks }),
            highlight: true,
          },
        ],
      }
    : null

  const text = {
    statsLabel: t("home.statsLabel"),
    loading: t("home.loading"),
    loadError: t("home.loadError"),
    retry: t("home.retry"),
  }

  const retry = () => {
    void refetch()
  }

  return { summary, text, isPending, isError, retry }
}
