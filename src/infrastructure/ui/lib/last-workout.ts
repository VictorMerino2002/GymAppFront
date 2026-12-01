import type { TFunction } from "i18next"
import { daysSince, formatDay, pluralForm } from "./format"

export function describeLastWorkout(
  t: TFunction,
  isoDay: string | null
): string {
  if (!isoDay) {
    return t("social.lastWorkout.never")
  }
  const days = daysSince(isoDay)
  if (days <= 0) {
    return t("social.lastWorkout.today")
  }
  if (days === 1) {
    return t("social.lastWorkout.yesterday")
  }
  if (days < 7) {
    return t("social.lastWorkout.daysAgo", { count: days })
  }
  return t("social.lastWorkout.onDay", { date: formatDay(isoDay) })
}

export function describeStreak(t: TFunction, weeks: number): string | null {
  if (weeks <= 0) {
    return null
  }
  return t(`social.streak.${pluralForm(weeks)}`, { count: weeks })
}

export function describeLastWorkoutDay(
  t: TFunction,
  isoDay: string | null
): string {
  if (!isoDay) {
    return t("profile.stats.never")
  }
  const days = daysSince(isoDay)
  if (days <= 0) {
    return t("profile.stats.today")
  }
  if (days === 1) {
    return t("profile.stats.yesterday")
  }
  return formatDay(isoDay)
}
