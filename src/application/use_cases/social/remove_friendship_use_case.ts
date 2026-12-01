import type { SocialApi } from "@/application/ports/social_api"

export class RemoveFriendshipUseCase {
  readonly socialApi: SocialApi

  constructor(socialApi: SocialApi) {
    this.socialApi = socialApi
  }

  execute(userId: string): Promise<void> {
    return this.socialApi.removeFriendship(userId)
  }
}
