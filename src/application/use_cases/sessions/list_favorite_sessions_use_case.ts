import type { SessionApi } from "@/application/ports/session_api"
import type { Session } from "@/domain/entities/session"
import type { Page } from "@/domain/value_objects/page"

export class ListFavoriteSessionsUseCase {
  readonly sessionApi: SessionApi

  constructor(sessionApi: SessionApi) {
    this.sessionApi = sessionApi
  }

  execute(params: { cursor?: string; limit?: number }): Promise<Page<Session>> {
    return this.sessionApi.listFavorites(params)
  }
}
