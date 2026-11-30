import type { SessionApi } from "@/application/ports/session_api"

const PAGE_SIZE = 100

export class ListFavoriteSessionIdsUseCase {
  readonly sessionApi: SessionApi

  constructor(sessionApi: SessionApi) {
    this.sessionApi = sessionApi
  }

  async execute(): Promise<string[]> {
    const ids: string[] = []
    let cursor: string | undefined
    do {
      const page = await this.sessionApi.listFavorites({
        cursor,
        limit: PAGE_SIZE,
      })
      ids.push(...page.items.map((session) => session.id))
      cursor = page.next_cursor ?? undefined
    } while (cursor)
    return ids
  }
}
