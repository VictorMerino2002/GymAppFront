import type { RoutineApi } from "@/application/ports/routine_api"

const PAGE_SIZE = 100

export class ListFavoriteRoutineIdsUseCase {
  readonly routineApi: RoutineApi

  constructor(routineApi: RoutineApi) {
    this.routineApi = routineApi
  }

  async execute(): Promise<string[]> {
    const ids: string[] = []
    let cursor: string | undefined
    do {
      const page = await this.routineApi.listFavorites({
        cursor,
        limit: PAGE_SIZE,
      })
      ids.push(...page.items.map((routine) => routine.id))
      cursor = page.next_cursor ?? undefined
    } while (cursor)
    return ids
  }
}
