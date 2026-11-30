import type { DifficultyLevel } from "@/domain/value_objects/difficulty_level"
import type { Routine } from "./routine"
import type { Session } from "./session"

export const ROUTINE_TITLE_MAX_LENGTH = 80
export const ROUTINE_DESCRIPTION_MAX_LENGTH = 500
export const ROUTINE_WEEKS_LIMITS = { min: 1, max: 52 } as const

const DEFAULT_WEEKS = 4

export type DraftSessionRef = {
  key: string
  session_id: string
  name: string
}

export type RoutineDraft = {
  title: string
  level: DifficultyLevel
  duration_weeks: number
  description: string
  sessions: DraftSessionRef[]
}

export type RoutineInput = {
  title: string
  level: DifficultyLevel
  duration_weeks: number
  description: string
  session_ids: string[]
}

export type RoutineDraftError = "titleRequired" | "sessionsRequired"

export function emptyRoutineDraft(): RoutineDraft {
  return {
    title: "",
    level: "medium",
    duration_weeks: DEFAULT_WEEKS,
    description: "",
    sessions: [],
  }
}

export function draftFromRoutine(routine: Routine): RoutineDraft {
  return {
    title: routine.title,
    level: routine.level,
    duration_weeks: routine.duration_weeks,
    description: routine.description,
    sessions: routine.sessions.map((ref) => ({
      key: crypto.randomUUID(),
      session_id: ref.session_id,
      name: ref.name,
    })),
  }
}

export function addSession(
  draft: RoutineDraft,
  session: Session
): RoutineDraft {
  const added: DraftSessionRef = {
    key: crypto.randomUUID(),
    session_id: session.id,
    name: session.name,
  }
  return { ...draft, sessions: [...draft.sessions, added] }
}

export function removeSession(draft: RoutineDraft, key: string): RoutineDraft {
  return {
    ...draft,
    sessions: draft.sessions.filter((session) => session.key !== key),
  }
}

export function moveSession(
  draft: RoutineDraft,
  key: string,
  offset: number
): RoutineDraft {
  const from = draft.sessions.findIndex((session) => session.key === key)
  const to = from + offset
  if (from < 0 || to < 0 || to >= draft.sessions.length) {
    return draft
  }
  const sessions = [...draft.sessions]
  const [moved] = sessions.splice(from, 1)
  sessions.splice(to, 0, moved)
  return { ...draft, sessions }
}

export function stepWeeks(
  draft: RoutineDraft,
  direction: 1 | -1
): RoutineDraft {
  const { min, max } = ROUTINE_WEEKS_LIMITS
  return {
    ...draft,
    duration_weeks: Math.min(
      max,
      Math.max(min, draft.duration_weeks + direction)
    ),
  }
}

export function validateRoutineDraft(draft: RoutineDraft): RoutineDraftError[] {
  const errors: RoutineDraftError[] = []
  if (draft.title.trim() === "") {
    errors.push("titleRequired")
  }
  if (draft.sessions.length === 0) {
    errors.push("sessionsRequired")
  }
  return errors
}

export function toRoutineInput(draft: RoutineDraft): RoutineInput {
  return {
    title: draft.title.trim(),
    level: draft.level,
    duration_weeks: draft.duration_weeks,
    description: draft.description.trim(),
    session_ids: draft.sessions.map((session) => session.session_id),
  }
}
