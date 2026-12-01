import type { ProfileApi } from "@/application/ports/profile_api"
import type { TokenStorage } from "@/application/ports/token_storage"
import type { PasswordChange } from "@/domain/entities/profile"

export class ChangePasswordUseCase {
  readonly profileApi: ProfileApi
  readonly tokenStorage: TokenStorage

  constructor(profileApi: ProfileApi, tokenStorage: TokenStorage) {
    this.profileApi = profileApi
    this.tokenStorage = tokenStorage
  }

  async execute(change: PasswordChange): Promise<void> {
    const tokens = await this.profileApi.changePassword(change)
    this.tokenStorage.set(tokens)
  }
}
