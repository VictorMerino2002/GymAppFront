import type { PageParams, SocialApi } from "@/application/ports/social_api"
import type { UserSummary } from "@/domain/entities/social"
import type { Page } from "@/domain/value_objects/page"

export class SearchUsersUseCase {
  readonly socialApi: SocialApi

  constructor(socialApi: SocialApi) {
    this.socialApi = socialApi
  }

  execute(
    params: PageParams & { username: string }
  ): Promise<Page<UserSummary>> {
    return this.socialApi.searchUsers({
      ...params,
      username: params.username.trim(),
    })
  }
}
