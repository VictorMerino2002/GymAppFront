import type {
  ExerciseHistory,
  NewExerciseSet,
} from "@/domain/entities/exercise_history"
import type { Page } from "@/domain/value_objects/page"

export type ListExerciseHistoryParams = {
  exerciseId?: string
  from?: string
  to?: string
  cursor?: string
  limit?: number
}

export interface ExerciseHistoryApi {
  list(params: ListExerciseHistoryParams): Promise<Page<ExerciseHistory>>
  create(set: NewExerciseSet): Promise<ExerciseHistory>
}
