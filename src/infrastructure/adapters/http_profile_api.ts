import type { ProfileApi } from "@/application/ports/profile_api"
import type { Profile } from "@/domain/entities/profile"
import type { ApiClient } from "@/infrastructure/http/api_client"

export class HttpProfileApi implements ProfileApi {
  readonly client: ApiClient

  constructor(client: ApiClient) {
    this.client = client
  }

  getProfile(): Promise<Profile> {
    return this.client.request<Profile>("GET", "/me")
  }
}
