import type { Exercise, ExerciseFilters } from "@/domain/entities/exercise"
import type { Page } from "@/domain/value_objects/page"

export type ListExercisesParams = ExerciseFilters & {
  cursor?: string
  limit?: number
}

export interface ExerciseApi {
  list(params: ListExercisesParams): Promise<Page<Exercise>>
  get(id: string): Promise<Exercise>
}
