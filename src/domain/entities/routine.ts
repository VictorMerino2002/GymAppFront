import type { Author } from "@/domain/value_objects/author"
import type { DifficultyLevel } from "@/domain/value_objects/difficulty_level"

export type SessionRef = {
  session_id: string
  name: string
}

export type Routine = {
  id: string
  author: Author
  title: string
  level: DifficultyLevel
  duration_weeks: number
  description: string
  sessions: SessionRef[]
  created_at: string
}

export function canManageRoutine(
  routine: Routine,
  userId: string,
  role: "user" | "admin"
): boolean {
  return role === "admin" || routine.author.user_id === userId
}
