import type { Session, SessionCompletion } from "@/domain/entities/session"
import type { SessionInput } from "@/domain/entities/session_draft"
import type { Page } from "@/domain/value_objects/page"

export type ListSessionsParams = {
  authorId?: string
  cursor?: string
  limit?: number
}

export interface SessionApi {
  list(params: ListSessionsParams): Promise<Page<Session>>
  listFavorites(params: {
    cursor?: string
    limit?: number
  }): Promise<Page<Session>>
  get(id: string): Promise<Session>
  create(input: SessionInput): Promise<Session>
  update(id: string, input: SessionInput): Promise<Session>
  delete(id: string): Promise<void>
  complete(id: string): Promise<SessionCompletion>
  addFavorite(id: string): Promise<void>
  removeFavorite(id: string): Promise<void>
}
