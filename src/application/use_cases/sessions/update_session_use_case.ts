import type { SessionApi } from "@/application/ports/session_api"
import type { WorkoutStorage } from "@/application/ports/workout_storage"
import type { Session } from "@/domain/entities/session"
import type { SessionInput } from "@/domain/entities/session_draft"

export class UpdateSessionUseCase {
  readonly sessionApi: SessionApi
  readonly workoutStorage: WorkoutStorage

  constructor(sessionApi: SessionApi, workoutStorage: WorkoutStorage) {
    this.sessionApi = sessionApi
    this.workoutStorage = workoutStorage
  }

  async execute(id: string, input: SessionInput): Promise<Session> {
    const session = await this.sessionApi.update(id, input)
    if (this.workoutStorage.load()?.sessionId === id) {
      this.workoutStorage.clear()
    }
    return session
  }
}
