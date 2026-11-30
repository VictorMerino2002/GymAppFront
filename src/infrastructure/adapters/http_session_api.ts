import type {
  ListSessionsParams,
  SessionApi,
} from "@/application/ports/session_api"
import type { Session, SessionCompletion } from "@/domain/entities/session"
import type { SessionInput } from "@/domain/entities/session_draft"
import type { Page } from "@/domain/value_objects/page"
import type { ApiClient } from "@/infrastructure/http/api_client"
import { queryString } from "@/infrastructure/http/query_string"

export class HttpSessionApi implements SessionApi {
  readonly client: ApiClient

  constructor(client: ApiClient) {
    this.client = client
  }

  list(params: ListSessionsParams): Promise<Page<Session>> {
    const query = queryString({
      author_id: params.authorId,
      cursor: params.cursor,
      limit: params.limit,
    })
    return this.client.request<Page<Session>>("GET", `/sessions${query}`)
  }

  listFavorites(params: {
    cursor?: string
    limit?: number
  }): Promise<Page<Session>> {
    const query = queryString({ cursor: params.cursor, limit: params.limit })
    return this.client.request<Page<Session>>(
      "GET",
      `/me/favorite-sessions${query}`
    )
  }

  get(id: string): Promise<Session> {
    return this.client.request<Session>(
      "GET",
      `/sessions/${encodeURIComponent(id)}`
    )
  }

  create(input: SessionInput): Promise<Session> {
    return this.client.request<Session>("POST", "/sessions", { body: input })
  }

  update(id: string, input: SessionInput): Promise<Session> {
    return this.client.request<Session>(
      "PUT",
      `/sessions/${encodeURIComponent(id)}`,
      { body: input }
    )
  }

  async delete(id: string): Promise<void> {
    await this.client.request<null>(
      "DELETE",
      `/sessions/${encodeURIComponent(id)}`
    )
  }

  complete(id: string): Promise<SessionCompletion> {
    return this.client.request<SessionCompletion>(
      "POST",
      `/sessions/${encodeURIComponent(id)}/complete`
    )
  }

  async addFavorite(id: string): Promise<void> {
    await this.client.request<null>(
      "POST",
      `/sessions/${encodeURIComponent(id)}/favorite`
    )
  }

  async removeFavorite(id: string): Promise<void> {
    await this.client.request<null>(
      "DELETE",
      `/sessions/${encodeURIComponent(id)}/favorite`
    )
  }
}
