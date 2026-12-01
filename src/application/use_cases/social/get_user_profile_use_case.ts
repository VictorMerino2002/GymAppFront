import type { SocialApi } from "@/application/ports/social_api"
import type { PublicProfile } from "@/domain/entities/social"

export class GetUserProfileUseCase {
  readonly socialApi: SocialApi

  constructor(socialApi: SocialApi) {
    this.socialApi = socialApi
  }

  execute(id: string): Promise<PublicProfile> {
    return this.socialApi.getUser(id)
  }
}
