import type { ProfileApi } from "@/application/ports/profile_api"
import type { Profile } from "@/domain/entities/profile"

export class UpdateUsernameUseCase {
  readonly profileApi: ProfileApi

  constructor(profileApi: ProfileApi) {
    this.profileApi = profileApi
  }

  execute(username: string): Promise<Profile> {
    return this.profileApi.updateProfile({ username: username.trim() })
  }
}
