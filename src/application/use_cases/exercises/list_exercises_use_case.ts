import type {
  ExerciseApi,
  ListExercisesParams,
} from "@/application/ports/exercise_api"
import type { Exercise } from "@/domain/entities/exercise"
import type { Page } from "@/domain/value_objects/page"

export class ListExercisesUseCase {
  readonly exerciseApi: ExerciseApi

  constructor(exerciseApi: ExerciseApi) {
    this.exerciseApi = exerciseApi
  }

  execute(params: ListExercisesParams): Promise<Page<Exercise>> {
    return this.exerciseApi.list(params)
  }
}
