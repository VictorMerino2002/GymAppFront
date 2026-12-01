import type { ProfileApi } from "@/application/ports/profile_api"
import type { TokenStorage } from "@/application/ports/token_storage"
import type { WorkoutStorage } from "@/application/ports/workout_storage"

export class DeleteAccountUseCase {
  readonly profileApi: ProfileApi
  readonly tokenStorage: TokenStorage
  readonly workoutStorage: WorkoutStorage

  constructor(
    profileApi: ProfileApi,
    tokenStorage: TokenStorage,
    workoutStorage: WorkoutStorage
  ) {
    this.profileApi = profileApi
    this.tokenStorage = tokenStorage
    this.workoutStorage = workoutStorage
  }

  async execute(password: string): Promise<void> {
    await this.profileApi.deleteAccount(password)
    this.workoutStorage.clear()
    this.tokenStorage.clear()
  }
}
