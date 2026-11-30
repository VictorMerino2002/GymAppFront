import type { SessionApi } from "@/application/ports/session_api"
import type { Session } from "@/domain/entities/session"
import type { SessionInput } from "@/domain/entities/session_draft"

export class CreateSessionUseCase {
  readonly sessionApi: SessionApi

  constructor(sessionApi: SessionApi) {
    this.sessionApi = sessionApi
  }

  execute(input: SessionInput): Promise<Session> {
    return this.sessionApi.create(input)
  }
}
