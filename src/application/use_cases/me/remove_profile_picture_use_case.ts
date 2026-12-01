import type { ProfileApi } from "@/application/ports/profile_api"
import type { Profile } from "@/domain/entities/profile"

export class RemoveProfilePictureUseCase {
  readonly profileApi: ProfileApi

  constructor(profileApi: ProfileApi) {
    this.profileApi = profileApi
  }

  execute(): Promise<Profile> {
    return this.profileApi.updateProfile({ picture_url: null })
  }
}
