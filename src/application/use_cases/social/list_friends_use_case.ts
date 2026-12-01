import type { PageParams, SocialApi } from "@/application/ports/social_api"
import type { Friend, FriendshipStatus } from "@/domain/entities/social"
import type { Page } from "@/domain/value_objects/page"

export class ListFriendsUseCase {
  readonly socialApi: SocialApi

  constructor(socialApi: SocialApi) {
    this.socialApi = socialApi
  }

  execute(
    params: PageParams & { status?: FriendshipStatus }
  ): Promise<Page<Friend>> {
    return this.socialApi.listFriends(params)
  }
}
