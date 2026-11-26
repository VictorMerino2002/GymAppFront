import type { AuthApi } from "@/application/ports/auth_api"
import type { Credentials } from "@/domain/entities/credentials"
import type { AuthTokens } from "@/domain/value_objects/auth_tokens"
import type { ApiClient } from "@/infrastructure/http/api_client"

export class HttpAuthApi implements AuthApi {
  readonly client: ApiClient

  constructor(client: ApiClient) {
    this.client = client
  }

  login(credentials: Credentials): Promise<AuthTokens> {
    return this.client.request<AuthTokens>("POST", "/auth/login", {
      body: credentials,
      auth: false,
    })
  }

  register(credentials: Credentials): Promise<AuthTokens> {
    return this.client.request<AuthTokens>("POST", "/auth/register", {
      body: credentials,
      auth: false,
    })
  }

  async logout(): Promise<void> {
    await this.client.request<null>("POST", "/auth/logout")
  }
}
