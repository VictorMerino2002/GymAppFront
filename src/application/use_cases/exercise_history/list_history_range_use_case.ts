import type { ExerciseHistoryApi } from "@/application/ports/exercise_history_api"
import type { ExerciseHistory } from "@/domain/entities/exercise_history"

const PAGE_SIZE = 100
const MAX_PAGES = 40

export type HistoryRange = {
  from: Date
  to: Date
  exerciseId?: string
}

export class ListHistoryRangeUseCase {
  readonly exerciseHistoryApi: ExerciseHistoryApi

  constructor(exerciseHistoryApi: ExerciseHistoryApi) {
    this.exerciseHistoryApi = exerciseHistoryApi
  }

  async execute(range: HistoryRange): Promise<ExerciseHistory[]> {
    const entries: ExerciseHistory[] = []
    let cursor: string | undefined
    for (let page = 0; page < MAX_PAGES; page += 1) {
      const result = await this.exerciseHistoryApi.list({
        exerciseId: range.exerciseId,
        from: range.from.toISOString(),
        to: range.to.toISOString(),
        cursor,
        limit: PAGE_SIZE,
      })
      entries.push(...result.items)
      if (!result.next_cursor) {
        break
      }
      cursor = result.next_cursor
    }
    return entries
  }
}
