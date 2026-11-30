import type {
  ListRoutinesParams,
  RoutineApi,
} from "@/application/ports/routine_api"
import type { Routine } from "@/domain/entities/routine"
import type { RoutineInput } from "@/domain/entities/routine_draft"
import type { Page } from "@/domain/value_objects/page"
import type { ApiClient } from "@/infrastructure/http/api_client"
import { queryString } from "@/infrastructure/http/query_string"

export class HttpRoutineApi implements RoutineApi {
  readonly client: ApiClient

  constructor(client: ApiClient) {
    this.client = client
  }

  list(params: ListRoutinesParams): Promise<Page<Routine>> {
    const query = queryString({
      author_id: params.authorId,
      cursor: params.cursor,
      limit: params.limit,
    })
    return this.client.request<Page<Routine>>("GET", `/routines${query}`)
  }

  listFavorites(params: {
    cursor?: string
    limit?: number
  }): Promise<Page<Routine>> {
    const query = queryString({ cursor: params.cursor, limit: params.limit })
    return this.client.request<Page<Routine>>(
      "GET",
      `/me/favorite-routines${query}`
    )
  }

  get(id: string): Promise<Routine> {
    return this.client.request<Routine>(
      "GET",
      `/routines/${encodeURIComponent(id)}`
    )
  }

  create(input: RoutineInput): Promise<Routine> {
    return this.client.request<Routine>("POST", "/routines", { body: input })
  }

  update(id: string, input: RoutineInput): Promise<Routine> {
    return this.client.request<Routine>(
      "PUT",
      `/routines/${encodeURIComponent(id)}`,
      { body: input }
    )
  }

  async delete(id: string): Promise<void> {
    await this.client.request<null>(
      "DELETE",
      `/routines/${encodeURIComponent(id)}`
    )
  }

  async addFavorite(id: string): Promise<void> {
    await this.client.request<null>(
      "POST",
      `/routines/${encodeURIComponent(id)}/favorite`
    )
  }

  async removeFavorite(id: string): Promise<void> {
    await this.client.request<null>(
      "DELETE",
      `/routines/${encodeURIComponent(id)}/favorite`
    )
  }
}
