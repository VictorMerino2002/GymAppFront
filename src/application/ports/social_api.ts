import type {
  FeedItem,
  Friend,
  FriendshipStatus,
  LeaderboardEntry,
  PublicProfile,
  UserSummary,
} from "@/domain/entities/social"
import type { Page } from "@/domain/value_objects/page"

export type PageParams = {
  cursor?: string
  limit?: number
}

export interface SocialApi {
  listFriends(
    params: PageParams & { status?: FriendshipStatus }
  ): Promise<Page<Friend>>
  searchUsers(
    params: PageParams & { username: string }
  ): Promise<Page<UserSummary>>
  getUser(id: string): Promise<PublicProfile>
  sendFriendRequest(userId: string): Promise<void>
  acceptFriendRequest(userId: string): Promise<void>
  removeFriendship(userId: string): Promise<void>
  feed(params: PageParams): Promise<Page<FeedItem>>
  leaderboard(): Promise<LeaderboardEntry[]>
}
