import type { SessionApi } from "@/application/ports/session_api"
import type { WorkoutStorage } from "@/application/ports/workout_storage"
import type { SessionCompletion } from "@/domain/entities/session"

export class CompleteSessionUseCase {
  readonly sessionApi: SessionApi
  readonly workoutStorage: WorkoutStorage

  constructor(sessionApi: SessionApi, workoutStorage: WorkoutStorage) {
    this.sessionApi = sessionApi
    this.workoutStorage = workoutStorage
  }

  async execute(id: string): Promise<SessionCompletion> {
    const completion = await this.sessionApi.complete(id)
    this.workoutStorage.clear()
    return completion
  }
}
