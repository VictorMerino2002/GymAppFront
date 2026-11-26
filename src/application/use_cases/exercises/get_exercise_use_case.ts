import type { ExerciseApi } from "@/application/ports/exercise_api"
import type { Exercise } from "@/domain/entities/exercise"

export class GetExerciseUseCase {
  readonly exerciseApi: ExerciseApi

  constructor(exerciseApi: ExerciseApi) {
    this.exerciseApi = exerciseApi
  }

  execute(id: string): Promise<Exercise> {
    return this.exerciseApi.get(id)
  }
}
