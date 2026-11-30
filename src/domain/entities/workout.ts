import type { Session, SessionCompletion } from "./session"

export const WEIGHT_STEP_KG = 2.5
export const REST_STEP_SECS = 15
const MAX_REST_SECS = 600

export type WorkoutPhase = "exercise" | "rest" | "finishing" | "done"

export type SetLoad = {
  weightKg: number | null
  reps: number
}

export type Workout = {
  sessionId: string
  phase: WorkoutPhase
  exerciseIndex: number
  setIndex: number
  restEndsAt: number | null
  restTotalSecs: number
  xp: number
  setsDone: number
  loads: Record<number, SetLoad>
  completion: SessionCompletion | null
}

export function startWorkout(session: Session): Workout {
  return {
    sessionId: session.id,
    phase: session.exercises.length > 0 ? "exercise" : "finishing",
    exerciseIndex: 0,
    setIndex: 0,
    restEndsAt: null,
    restTotalSecs: 0,
    xp: 0,
    setsDone: 0,
    loads: {},
    completion: null,
  }
}

function nextPointer(
  session: Session,
  workout: Workout
): { exerciseIndex: number; setIndex: number } | null {
  const exercise = session.exercises[workout.exerciseIndex]
  if (exercise && workout.setIndex + 1 < exercise.sets) {
    return {
      exerciseIndex: workout.exerciseIndex,
      setIndex: workout.setIndex + 1,
    }
  }
  if (workout.exerciseIndex + 1 < session.exercises.length) {
    return { exerciseIndex: workout.exerciseIndex + 1, setIndex: 0 }
  }
  return null
}

export function upcomingExerciseIndex(
  session: Session,
  workout: Workout
): number | null {
  return nextPointer(session, workout)?.exerciseIndex ?? null
}

export function completeSet(
  session: Session,
  workout: Workout,
  xpAwarded: number,
  now: number
): Workout {
  const progressed = {
    ...workout,
    xp: workout.xp + xpAwarded,
    setsDone: workout.setsDone + 1,
  }

  if (nextPointer(session, workout) === null) {
    return { ...progressed, phase: "finishing", restEndsAt: null }
  }

  const restSecs = session.exercises[workout.exerciseIndex]?.rest_secs ?? 0
  return {
    ...progressed,
    phase: "rest",
    restTotalSecs: restSecs,
    restEndsAt: now + restSecs * 1000,
  }
}

export function endRest(session: Session, workout: Workout): Workout {
  const next = nextPointer(session, workout)
  if (!next) {
    return { ...workout, phase: "finishing", restEndsAt: null }
  }
  return { ...workout, ...next, phase: "exercise", restEndsAt: null }
}

export function adjustRest(
  workout: Workout,
  deltaSecs: number,
  now: number
): Workout {
  if (workout.phase !== "rest" || workout.restEndsAt === null) {
    return workout
  }
  const remainingMs = Math.max(0, workout.restEndsAt - now)
  const adjustedMs = Math.min(
    MAX_REST_SECS * 1000,
    Math.max(0, remainingMs + deltaSecs * 1000)
  )
  return {
    ...workout,
    restEndsAt: now + adjustedMs,
    restTotalSecs: Math.max(
      Math.ceil(adjustedMs / 1000),
      workout.restTotalSecs + deltaSecs
    ),
  }
}

export function restRemainingSecs(workout: Workout, now: number): number {
  if (workout.restEndsAt === null) {
    return 0
  }
  return Math.max(0, Math.ceil((workout.restEndsAt - now) / 1000))
}

export function finishEarly(workout: Workout): Workout {
  return { ...workout, phase: "finishing", restEndsAt: null }
}

export function markCompleted(
  workout: Workout,
  completion: SessionCompletion
): Workout {
  return {
    ...workout,
    phase: "done",
    xp: workout.xp + completion.xp_awarded,
    completion,
  }
}

export function setLoad(
  workout: Workout,
  exerciseIndex: number,
  load: SetLoad
): Workout {
  return { ...workout, loads: { ...workout.loads, [exerciseIndex]: load } }
}

export function stepWeight(weightKg: number | null, direction: 1 | -1) {
  const next = (weightKg ?? 0) + direction * WEIGHT_STEP_KG
  return next <= 0 ? null : Math.round(next * 100) / 100
}

export function stepReps(reps: number, direction: 1 | -1) {
  return Math.max(1, reps + direction)
}
