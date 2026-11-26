export const EXERCISE_CATEGORIES = ["strength", "cardio", "mobility"] as const

export type ExerciseCategory = (typeof EXERCISE_CATEGORIES)[number]

export function isExerciseCategory(
  value: string | null | undefined
): value is ExerciseCategory {
  return EXERCISE_CATEGORIES.some((category) => category === value)
}
