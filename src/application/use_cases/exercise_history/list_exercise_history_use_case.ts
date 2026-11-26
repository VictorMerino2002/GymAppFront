import type {
  ExerciseHistoryApi,
  ListExerciseHistoryParams,
} from "@/application/ports/exercise_history_api"
import type { ExerciseHistory } from "@/domain/entities/exercise_history"
import type { Page } from "@/domain/value_objects/page"

export class ListExerciseHistoryUseCase {
  readonly exerciseHistoryApi: ExerciseHistoryApi

  constructor(exerciseHistoryApi: ExerciseHistoryApi) {
    this.exerciseHistoryApi = exerciseHistoryApi
  }

  execute(params: ListExerciseHistoryParams): Promise<Page<ExerciseHistory>> {
    return this.exerciseHistoryApi.list(params)
  }
}
