import type { ProfileApi } from "@/application/ports/profile_api"
import type { Profile } from "@/domain/entities/profile"

export class GetProfileUseCase {
  readonly profileApi: ProfileApi

  constructor(profileApi: ProfileApi) {
    this.profileApi = profileApi
  }

  execute(): Promise<Profile> {
    return this.profileApi.getProfile()
  }
}
