export type ProfileStats = {
  level: number
  xp: number
  current_level_xp: number
  next_level_xp: number
  exercises_done: number
  sessions_done: number
  streak_weeks: number
  last_workout_date: string | null
  xp_today: number
  daily_xp_cap: number
}

export type PersonalRecord = {
  weight_kg: number
  reps: number
  exercise_name: string | null
  achieved_at: string | null
}

export type ProfileChanges = {
  username?: string
  picture_url?: string | null
}

export type PasswordChange = {
  current_password: string
  new_password: string
}

export type Profile = {
  id: string
  username: string
  picture_url: string | null
  role: "user" | "admin"
  stats: ProfileStats
  personal_records: Record<string, PersonalRecord>
}

export function levelProgress(stats: ProfileStats): number {
  const span = stats.next_level_xp - stats.current_level_xp
  if (span <= 0) {
    return 0
  }
  const progress = ((stats.xp - stats.current_level_xp) / span) * 100
  return Math.min(100, Math.max(0, Math.round(progress)))
}

export const XP_RULES = {
  perSet: 10,
  perRecord: 25,
  perSession: 50,
} as const

const XP_PER_STREAK_WEEK = 5
const MAX_STREAK_BONUS = 50

export function streakBonus(streakWeeks: number): number {
  if (streakWeeks <= 1) {
    return 0
  }
  return Math.min(XP_PER_STREAK_WEEK * (streakWeeks - 1), MAX_STREAK_BONUS)
}

export function dailyXpProgress(stats: ProfileStats): number {
  if (stats.daily_xp_cap <= 0) {
    return 0
  }
  return Math.min(100, Math.round((stats.xp_today / stats.daily_xp_cap) * 100))
}
