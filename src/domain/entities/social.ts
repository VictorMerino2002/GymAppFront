import type { PersonalRecord } from "./profile"

export type FriendshipStatus = "pending" | "accepted"

export type Friend = {
  user_id: string
  username: string
  picture_url: string | null
  status: FriendshipStatus
  requested_by_me: boolean
  level: number
  streak_weeks: number
  last_workout_date: string | null
}

export type UserSummary = {
  id: string
  username: string
  picture_url: string | null
}

export type LeaderboardEntry = {
  rank: number
  user_id: string
  username: string
  picture_url: string | null
  level: number
  xp: number
  streak_weeks: number
  is_me: boolean
}

type ActivityBase = {
  id: string
  user_id: string
  created_at: string
  username: string
  picture_url: string | null
}

export type FeedItem = ActivityBase &
  (
    | { type: "session_completed"; session_id: string; session_name: string }
    | {
        type: "personal_record"
        exercise_id: string
        exercise_name: string
        weight_kg: number
        reps: number
      }
    | { type: "level_up"; level: number }
  )

export type FriendshipSummary = {
  status: FriendshipStatus
  requested_by_me: boolean
}

export type PublicProfile = {
  id: string
  username: string
  picture_url: string | null
  level: number
  xp: number
  streak_weeks: number
  last_workout_date: string | null
  sessions_done: number
  exercises_done: number
  is_me: boolean
  friendship: FriendshipSummary | null
  personal_records: Record<string, PersonalRecord> | null
}

export type FriendshipState = "none" | "outgoing" | "incoming" | "friends"

export function friendshipState(
  friendship: FriendshipSummary | null
): FriendshipState {
  if (!friendship) {
    return "none"
  }
  if (friendship.status === "accepted") {
    return "friends"
  }
  return friendship.requested_by_me ? "outgoing" : "incoming"
}
