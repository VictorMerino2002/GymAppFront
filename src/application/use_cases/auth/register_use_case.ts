import type { AuthApi } from "@/application/ports/auth_api"
import type { TokenStorage } from "@/application/ports/token_storage"
import type { Credentials } from "@/domain/entities/credentials"

export class RegisterUseCase {
  readonly authApi: AuthApi
  readonly tokenStorage: TokenStorage

  constructor(authApi: AuthApi, tokenStorage: TokenStorage) {
    this.authApi = authApi
    this.tokenStorage = tokenStorage
  }

  async execute(credentials: Credentials): Promise<void> {
    const tokens = await this.authApi.register(credentials)
    this.tokenStorage.set(tokens)
  }
}
