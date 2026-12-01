import type { SocialApi } from "@/application/ports/social_api"

export class SendFriendRequestUseCase {
  readonly socialApi: SocialApi

  constructor(socialApi: SocialApi) {
    this.socialApi = socialApi
  }

  execute(userId: string): Promise<void> {
    return this.socialApi.sendFriendRequest(userId)
  }
}
