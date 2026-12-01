import type {
  ExerciseHistoryApi,
  ListExerciseHistoryParams,
} from "@/application/ports/exercise_history_api"
import type {
  ExerciseHistory,
  NewExerciseSet,
} from "@/domain/entities/exercise_history"
import type { Page } from "@/domain/value_objects/page"
import type { ApiClient } from "@/infrastructure/http/api_client"
import { queryString } from "@/infrastructure/http/query_string"

export class HttpExerciseHistoryApi implements ExerciseHistoryApi {
  readonly client: ApiClient

  constructor(client: ApiClient) {
    this.client = client
  }

  list(params: ListExerciseHistoryParams): Promise<Page<ExerciseHistory>> {
    const query = queryString({
      exercise_id: params.exerciseId,
      from: params.from,
      to: params.to,
      cursor: params.cursor,
      limit: params.limit,
    })
    return this.client.request<Page<ExerciseHistory>>(
      "GET",
      `/me/exercise-history${query}`
    )
  }

  create(set: NewExerciseSet): Promise<ExerciseHistory> {
    return this.client.request<ExerciseHistory>(
      "POST",
      "/me/exercise-history",
      {
        body: set,
      }
    )
  }
}
