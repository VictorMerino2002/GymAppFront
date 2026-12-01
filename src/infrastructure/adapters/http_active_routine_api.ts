import type { ActiveRoutineApi } from "@/application/ports/active_routine_api"
import type { ActiveRoutine } from "@/domain/entities/active_routine"
import type { ApiClient } from "@/infrastructure/http/api_client"

export class HttpActiveRoutineApi implements ActiveRoutineApi {
  readonly client: ApiClient

  constructor(client: ApiClient) {
    this.client = client
  }

  get(): Promise<ActiveRoutine | null> {
    return this.client.request<ActiveRoutine | null>(
      "GET",
      "/me/active-routine"
    )
  }

  start(routineId: string): Promise<ActiveRoutine> {
    return this.client.request<ActiveRoutine>("PUT", "/me/active-routine", {
      body: { routine_id: routineId },
    })
  }

  async stop(): Promise<void> {
    await this.client.request<null>("DELETE", "/me/active-routine")
  }
}
