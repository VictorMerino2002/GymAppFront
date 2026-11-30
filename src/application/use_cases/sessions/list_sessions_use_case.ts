import type {
  ListSessionsParams,
  SessionApi,
} from "@/application/ports/session_api"
import type { Session } from "@/domain/entities/session"
import type { Page } from "@/domain/value_objects/page"

export class ListSessionsUseCase {
  readonly sessionApi: SessionApi

  constructor(sessionApi: SessionApi) {
    this.sessionApi = sessionApi
  }

  execute(params: ListSessionsParams): Promise<Page<Session>> {
    return this.sessionApi.list(params)
  }
}
