import type { ProfileApi } from "@/application/ports/profile_api"
import type {
  PasswordChange,
  Profile,
  ProfileChanges,
} from "@/domain/entities/profile"
import type { AuthTokens } from "@/domain/value_objects/auth_tokens"
import type { ApiClient } from "@/infrastructure/http/api_client"

export class HttpProfileApi implements ProfileApi {
  readonly client: ApiClient

  constructor(client: ApiClient) {
    this.client = client
  }

  getProfile(): Promise<Profile> {
    return this.client.request<Profile>("GET", "/me")
  }

  updateProfile(changes: ProfileChanges): Promise<Profile> {
    return this.client.request<Profile>("PATCH", "/me", { body: changes })
  }

  changePassword(change: PasswordChange): Promise<AuthTokens> {
    return this.client.request<AuthTokens>("POST", "/me/password", {
      body: change,
    })
  }

  async deleteAccount(password: string): Promise<void> {
    await this.client.request<null>("DELETE", "/me", { body: { password } })
  }
}
