import type { Exercise } from "./exercise"
import type { Session } from "./session"

export const SESSION_NAME_MAX_LENGTH = 60

export const SESSION_EXERCISE_LIMITS = {
  sets: { min: 1, max: 20, step: 1 },
  reps: { min: 1, max: 100, step: 1 },
  rest_secs: { min: 0, max: 600, step: 15 },
} as const

const DEFAULT_SETS = 3
const DEFAULT_REPS = 10
const DEFAULT_REST_SECS = 90

export type DraftField = keyof typeof SESSION_EXERCISE_LIMITS

export type DraftExercise = {
  key: string
  exercise_id: string
  name: string
  sets: number
  reps: number
  rest_secs: number
}

export type SessionDraft = {
  name: string
  exercises: DraftExercise[]
}

export type SessionInput = {
  name: string
  exercises: {
    exercise_id: string
    sets: number
    reps: number
    rest_secs: number
  }[]
}

export type SessionDraftError = "nameRequired" | "exercisesRequired"

export function emptyDraft(): SessionDraft {
  return { name: "", exercises: [] }
}

export function draftFromSession(session: Session): SessionDraft {
  return {
    name: session.name,
    exercises: session.exercises.map((exercise) => ({
      key: crypto.randomUUID(),
      exercise_id: exercise.exercise_id,
      name: exercise.name,
      sets: exercise.sets,
      reps: exercise.reps,
      rest_secs: exercise.rest_secs,
    })),
  }
}

export function addExercise(
  draft: SessionDraft,
  exercise: Exercise
): SessionDraft {
  const added: DraftExercise = {
    key: crypto.randomUUID(),
    exercise_id: exercise.id,
    name: exercise.name,
    sets: DEFAULT_SETS,
    reps: DEFAULT_REPS,
    rest_secs: DEFAULT_REST_SECS,
  }
  return { ...draft, exercises: [...draft.exercises, added] }
}

export function removeExercise(draft: SessionDraft, key: string): SessionDraft {
  return {
    ...draft,
    exercises: draft.exercises.filter((exercise) => exercise.key !== key),
  }
}

export function moveExercise(
  draft: SessionDraft,
  key: string,
  offset: number
): SessionDraft {
  const from = draft.exercises.findIndex((exercise) => exercise.key === key)
  const to = from + offset
  if (from < 0 || to < 0 || to >= draft.exercises.length) {
    return draft
  }
  const exercises = [...draft.exercises]
  const [moved] = exercises.splice(from, 1)
  exercises.splice(to, 0, moved)
  return { ...draft, exercises }
}

export function stepExercise(
  draft: SessionDraft,
  key: string,
  field: DraftField,
  direction: 1 | -1
): SessionDraft {
  const { min, max, step } = SESSION_EXERCISE_LIMITS[field]
  return {
    ...draft,
    exercises: draft.exercises.map((exercise) =>
      exercise.key === key
        ? {
            ...exercise,
            [field]: Math.min(
              max,
              Math.max(min, exercise[field] + direction * step)
            ),
          }
        : exercise
    ),
  }
}

export function canStep(
  exercise: DraftExercise,
  field: DraftField,
  direction: 1 | -1
): boolean {
  const { min, max } = SESSION_EXERCISE_LIMITS[field]
  return direction > 0 ? exercise[field] < max : exercise[field] > min
}

export function validateSessionDraft(draft: SessionDraft): SessionDraftError[] {
  const errors: SessionDraftError[] = []
  if (draft.name.trim() === "") {
    errors.push("nameRequired")
  }
  if (draft.exercises.length === 0) {
    errors.push("exercisesRequired")
  }
  return errors
}

export function toSessionInput(draft: SessionDraft): SessionInput {
  return {
    name: draft.name.trim(),
    exercises: draft.exercises.map((exercise) => ({
      exercise_id: exercise.exercise_id,
      sets: exercise.sets,
      reps: exercise.reps,
      rest_secs: exercise.rest_secs,
    })),
  }
}
