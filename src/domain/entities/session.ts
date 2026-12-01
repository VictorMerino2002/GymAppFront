import type { Author } from "@/domain/value_objects/author"
import type { Muscle } from "@/domain/value_objects/muscle"

export type SessionExercise = {
  exercise_id: string
  name: string
  sets: number
  reps: number
  rest_secs: number
}

export type Session = {
  id: string
  name: string
  author: Author
  exercises: SessionExercise[]
  muscles: Muscle[]
}

export type SessionCompletion = {
  session_id: string
  xp_awarded: number
  xp: number
  level: number
  sessions_done: number
  routine_advanced?: boolean
}

export function totalSets(session: Session): number {
  return session.exercises.reduce((total, exercise) => total + exercise.sets, 0)
}

export function canManageSession(
  session: Session,
  userId: string,
  role: "user" | "admin"
): boolean {
  return role === "admin" || session.author.user_id === userId
}
