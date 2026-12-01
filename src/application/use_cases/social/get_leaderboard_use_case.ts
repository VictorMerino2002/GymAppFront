import type { SocialApi } from "@/application/ports/social_api"
import type { LeaderboardEntry } from "@/domain/entities/social"

export class GetLeaderboardUseCase {
  readonly socialApi: SocialApi

  constructor(socialApi: SocialApi) {
    this.socialApi = socialApi
  }

  execute(): Promise<LeaderboardEntry[]> {
    return this.socialApi.leaderboard()
  }
}
