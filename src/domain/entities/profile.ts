export type ProfileStats = {
  level: number
  xp: number
  current_level_xp: number
  next_level_xp: number
  exercises_done: number
  sessions_done: number
  streak_weeks: number
}

export type PersonalRecord = {
  weight_kg: number
  reps: number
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
