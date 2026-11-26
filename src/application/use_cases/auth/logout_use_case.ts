import type { AuthApi } from "@/application/ports/auth_api"
import type { TokenStorage } from "@/application/ports/token_storage"

export class LogoutUseCase {
  readonly authApi: AuthApi
  readonly tokenStorage: TokenStorage

  constructor(authApi: AuthApi, tokenStorage: TokenStorage) {
    this.authApi = authApi
    this.tokenStorage = tokenStorage
  }

  async execute(): Promise<void> {
    try {
      await this.authApi.logout()
    } finally {
      this.tokenStorage.clear()
    }
  }
}
