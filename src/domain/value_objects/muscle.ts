export const MUSCLES = [
  "chest",
  "front_delts",
  "side_delts",
  "rear_delts",
  "rotator_cuff",
  "traps",
  "neck",
  "upper_back",
  "lats",
  "lower_back",
  "biceps",
  "triceps",
  "forearms",
  "abs",
  "obliques",
  "serratus",
  "hip_flexors",
  "glutes",
  "quadriceps",
  "hamstrings",
  "adductors",
  "abductors",
  "calves",
  "tibialis",
] as const

export type Muscle = (typeof MUSCLES)[number]

export function isMuscle(value: string | null | undefined): value is Muscle {
  return MUSCLES.some((muscle) => muscle === value)
}
