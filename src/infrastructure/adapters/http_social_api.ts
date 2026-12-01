import type { PageParams, SocialApi } from "@/application/ports/social_api"
import type {
  FeedItem,
  Friend,
  FriendshipStatus,
  LeaderboardEntry,
  PublicProfile,
  UserSummary,
} from "@/domain/entities/social"
import type { Page } from "@/domain/value_objects/page"
import type { ApiClient } from "@/infrastructure/http/api_client"
import { queryString } from "@/infrastructure/http/query_string"

function friendPath(userId: string): string {
  return `/friends/${encodeURIComponent(userId)}`
}

export class HttpSocialApi implements SocialApi {
  readonly client: ApiClient

  constructor(client: ApiClient) {
    this.client = client
  }

  listFriends(
    params: PageParams & { status?: FriendshipStatus }
  ): Promise<Page<Friend>> {
    const query = queryString({
      status: params.status,
      cursor: params.cursor,
      limit: params.limit,
    })
    return this.client.request<Page<Friend>>("GET", `/me/friends${query}`)
  }

  searchUsers(
    params: PageParams & { username: string }
  ): Promise<Page<UserSummary>> {
    const query = queryString({
      username: params.username,
      cursor: params.cursor,
      limit: params.limit,
    })
    return this.client.request<Page<UserSummary>>("GET", `/users${query}`)
  }

  getUser(id: string): Promise<PublicProfile> {
    return this.client.request<PublicProfile>(
      "GET",
      `/users/${encodeURIComponent(id)}`
    )
  }

  async sendFriendRequest(userId: string): Promise<void> {
    await this.client.request<unknown>("POST", friendPath(userId))
  }

  async acceptFriendRequest(userId: string): Promise<void> {
    await this.client.request<unknown>("POST", `${friendPath(userId)}/accept`)
  }

  async removeFriendship(userId: string): Promise<void> {
    await this.client.request<unknown>("DELETE", friendPath(userId))
  }

  feed(params: PageParams): Promise<Page<FeedItem>> {
    const query = queryString({ cursor: params.cursor, limit: params.limit })
    return this.client.request<Page<FeedItem>>("GET", `/me/feed${query}`)
  }

  leaderboard(): Promise<LeaderboardEntry[]> {
    return this.client.request<LeaderboardEntry[]>("GET", "/me/leaderboard")
  }
}
