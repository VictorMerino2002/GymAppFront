import type { PageParams, SocialApi } from "@/application/ports/social_api"
import type { FeedItem } from "@/domain/entities/social"
import type { Page } from "@/domain/value_objects/page"

export class GetFeedUseCase {
  readonly socialApi: SocialApi

  constructor(socialApi: SocialApi) {
    this.socialApi = socialApi
  }

  execute(params: PageParams): Promise<Page<FeedItem>> {
    return this.socialApi.feed(params)
  }
}
