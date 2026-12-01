import type { ExerciseFilters } from "@/domain/entities/exercise"

export const queryKeys = {
  profile: ["me"] as const,
  activeRoutine: ["me", "active-routine"] as const,
  exercises: (filters: ExerciseFilters) => ["exercises", filters] as const,
  exercise: (id: string) => ["exercise", id] as const,
  exerciseHistory: (exerciseId: string) =>
    ["exercise-history", exerciseId] as const,
  historyRange: (from: string, exerciseId?: string) =>
    ["exercise-history", "range", from, exerciseId ?? null] as const,
  lastSet: (exerciseId: string) =>
    ["exercise-history", exerciseId, "last"] as const,
  sessions: (scope: string, authorId?: string) =>
    ["sessions", scope, authorId ?? null] as const,
  session: (id: string) => ["session", id] as const,
  favoriteSessions: ["sessions", "favorites"] as const,
  favoriteSessionIds: ["favorite-ids", "sessions"] as const,
  routines: (scope: string, authorId?: string) =>
    ["routines", scope, authorId ?? null] as const,
  routine: (id: string) => ["routine", id] as const,
  favoriteRoutines: ["routines", "favorites"] as const,
  favoriteRoutineIds: ["favorite-ids", "routines"] as const,
  friends: (status: string) => ["friends", status] as const,
  userSearch: (username: string) => ["user-search", username] as const,
  user: (id: string) => ["user", id] as const,
  feed: ["feed"] as const,
  leaderboard: ["leaderboard"] as const,
}
