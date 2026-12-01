import { useQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import {
  dailyXpProgress,
  levelProgress,
  streakBonus,
  XP_RULES,
} from "@/domain/entities/profile"
import { totalSets } from "@/domain/entities/session"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useActiveRoutine } from "@/infrastructure/ui/hooks/use-active-routine"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import {
  capitalize,
  formatDuration,
  formatLongDate,
  formatNumber,
  pluralForm,
} from "@/infrastructure/ui/lib/format"

const FRIENDS_COUNT_LIMIT = 100
const MAX_MUSCLES = 4

export function useHomePage() {
  const { t } = useTranslation()
  const { data: profile, isPending, isError, refetch } = useProfile()
  const { active } = useActiveRoutine()
  const nextRef = active?.next_session ?? null

  const nextSessionQuery = useQuery({
    queryKey: queryKeys.session(nextRef?.session_id ?? ""),
    queryFn: () =>
      dependencies.getSessionUseCase.execute(nextRef?.session_id ?? ""),
    enabled: nextRef !== null,
  })

  const friendsQuery = useQuery({
    queryKey: queryKeys.friends("accepted-count"),
    queryFn: () =>
      dependencies.listFriendsUseCase.execute({
        status: "accepted",
        limit: FRIENDS_COUNT_LIMIT,
      }),
  })

  const stats = profile?.stats
  const startTo = nextRef ? `/train/${nextRef.session_id}` : "/train"

  const header = profile
    ? {
        date: formatLongDate(),
        greeting: t("home.greeting", { name: profile.username }),
        startTo,
        start: t("home.start"),
      }
    : null

  const level = stats
    ? {
        badge: t("home.levelBadge"),
        value: String(stats.level),
        xp: t("home.xp", { xp: formatNumber(stats.xp) }),
        remaining: t("home.remaining", {
          xp: formatNumber(Math.max(stats.next_level_xp - stats.xp, 0)),
          level: stats.level + 1,
        }),
        range: `${formatNumber(stats.current_level_xp)} → ${formatNumber(stats.next_level_xp)}`,
        progress: levelProgress(stats),
        progressLabel: t("home.progressLabel", { level: stats.level + 1 }),
        rules: [
          t("home.rules.set", { xp: XP_RULES.perSet }),
          t("home.rules.record", { xp: XP_RULES.perRecord }),
          t("home.rules.session", { xp: XP_RULES.perSession }),
        ],
      }
    : null

  const bonus = stats ? streakBonus(stats.streak_weeks) : 0
  const streak = stats
    ? {
        title: t("home.streak.title"),
        value: t(`home.streak.weeks.${pluralForm(stats.streak_weeks)}`, {
          count: stats.streak_weeks,
        }),
        detail:
          stats.streak_weeks === 0
            ? t("home.streak.start")
            : bonus > 0
              ? t("home.streak.bonus", { xp: bonus })
              : t("home.streak.keep"),
      }
    : null

  const today = stats
    ? {
        title: t("home.today.title"),
        value: formatNumber(stats.xp_today),
        cap: t("home.today.cap", { cap: formatNumber(stats.daily_xp_cap) }),
        progress: dailyXpProgress(stats),
        progressLabel: t("home.today.title"),
        note: t("home.today.note", { cap: formatNumber(stats.daily_xp_cap) }),
      }
    : null

  const friendsCount = friendsQuery.data
    ? friendsQuery.data.next_cursor
      ? `${FRIENDS_COUNT_LIMIT}+`
      : formatNumber(friendsQuery.data.items.length)
    : "—"

  const statItems = stats
    ? [
        {
          id: "sessions",
          label: t("home.stats.sessions"),
          value: formatNumber(stats.sessions_done),
        },
        {
          id: "sets",
          label: t("home.stats.sets"),
          value: formatNumber(stats.exercises_done),
        },
        {
          id: "records",
          label: t("home.stats.records"),
          value: formatNumber(
            Object.keys(profile?.personal_records ?? {}).length
          ),
        },
        { id: "friends", label: t("home.stats.friends"), value: friendsCount },
      ]
    : []

  const session = nextSessionQuery.data
  const next = active
    ? {
        eyebrow: t("home.next.eyebrow", { routine: active.routine.title }),
        name: nextRef?.name ?? active.routine.title,
        routineTo: `/routines/${active.routine.id}`,
        routineLabel: t("home.next.viewRoutine"),
        startTo,
        startLabel: t("home.next.start"),
        week: active.finished
          ? t("routines.active.finished")
          : t("home.next.week", {
              current: active.current_week,
              total: active.total_weeks,
            }),
        summary: session
          ? t("training.sessionSummary", {
              exercises: t(
                `training.exercisesCount.${pluralForm(session.exercises.length)}`,
                { count: session.exercises.length }
              ),
              sets: t(`training.setsCount.${pluralForm(totalSets(session))}`, {
                count: totalSets(session),
              }),
            })
          : null,
        exercises: (session?.exercises ?? []).map((exercise, index) => ({
          id: `${index}-${exercise.exercise_id}`,
          name: capitalize(exercise.name),
          target: t("home.next.target", {
            sets: exercise.sets,
            reps: exercise.reps,
            rest: formatDuration(exercise.rest_secs),
          }),
        })),
        muscles: (session?.muscles ?? [])
          .slice(0, MAX_MUSCLES)
          .map((muscle) => ({
            id: muscle,
            label: t(`muscles.${muscle}`),
          })),
      }
    : null

  const text = {
    statsLabel: t("home.statsLabel"),
    progress: t("home.progressLink"),
    progressLabel: t("home.progressSection"),
    loading: t("home.loading"),
    loadError: t("home.loadError"),
    retry: t("home.retry"),
    noRoutineTitle: t("home.next.emptyTitle"),
    noRoutineText: t("home.next.emptyText"),
    browseRoutines: t("home.next.browse"),
    leaderboardTitle: t("social.leaderboard.title"),
    feedTitle: t("social.feed.title"),
    seeAll: t("home.seeAll"),
    seeAllLeaderboard: t("home.seeAllLeaderboard"),
    seeAllFeed: t("home.seeAllFeed"),
  }

  return {
    text,
    isPending,
    isError,
    retry: () => {
      void refetch()
    },
    header,
    level,
    streak,
    today,
    statItems,
    next,
  }
}
