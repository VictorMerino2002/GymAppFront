import type { SessionApi } from "@/application/ports/session_api"
import type { WorkoutStorage } from "@/application/ports/workout_storage"

export class DeleteSessionUseCase {
  readonly sessionApi: SessionApi
  readonly workoutStorage: WorkoutStorage

  constructor(sessionApi: SessionApi, workoutStorage: WorkoutStorage) {
    this.sessionApi = sessionApi
    this.workoutStorage = workoutStorage
  }

  async execute(id: string): Promise<void> {
    await this.sessionApi.delete(id)
    if (this.workoutStorage.load()?.sessionId === id) {
      this.workoutStorage.clear()
    }
  }
}
