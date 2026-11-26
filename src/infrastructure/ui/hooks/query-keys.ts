import type { ExerciseFilters } from "@/domain/entities/exercise"

export const queryKeys = {
  profile: ["me"] as const,
  exercises: (filters: ExerciseFilters) => ["exercises", filters] as const,
  exercise: (id: string) => ["exercise", id] as const,
  exerciseHistory: (exerciseId: string) =>
    ["exercise-history", exerciseId] as const,
}
