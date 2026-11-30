import type { SessionApi } from "@/application/ports/session_api"
import type { Session } from "@/domain/entities/session"

export class GetSessionUseCase {
  readonly sessionApi: SessionApi

  constructor(sessionApi: SessionApi) {
    this.sessionApi = sessionApi
  }

  execute(id: string): Promise<Session> {
    return this.sessionApi.get(id)
  }
}
