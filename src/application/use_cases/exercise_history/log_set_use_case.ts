import type { ExerciseHistoryApi } from "@/application/ports/exercise_history_api"
import type {
  ExerciseHistory,
  NewExerciseSet,
} from "@/domain/entities/exercise_history"

export class LogSetUseCase {
  readonly exerciseHistoryApi: ExerciseHistoryApi

  constructor(exerciseHistoryApi: ExerciseHistoryApi) {
    this.exerciseHistoryApi = exerciseHistoryApi
  }

  execute(set: NewExerciseSet): Promise<ExerciseHistory> {
    return this.exerciseHistoryApi.create(set)
  }
}
