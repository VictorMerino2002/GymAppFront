import type {
  ExerciseApi,
  ListExercisesParams,
} from "@/application/ports/exercise_api"
import type { Exercise } from "@/domain/entities/exercise"
import type { Page } from "@/domain/value_objects/page"
import type { ApiClient } from "@/infrastructure/http/api_client"
import { queryString } from "@/infrastructure/http/query_string"

export class HttpExerciseApi implements ExerciseApi {
  readonly client: ApiClient

  constructor(client: ApiClient) {
    this.client = client
  }

  list(params: ListExercisesParams): Promise<Page<Exercise>> {
    const query = queryString({
      name: params.name,
      category: params.category,
      muscle: params.muscle,
      equipment: params.equipment,
      cursor: params.cursor,
      limit: params.limit,
    })
    return this.client.request<Page<Exercise>>("GET", `/exercises${query}`)
  }

  get(id: string): Promise<Exercise> {
    return this.client.request<Exercise>(
      "GET",
      `/exercises/${encodeURIComponent(id)}`
    )
  }
}
