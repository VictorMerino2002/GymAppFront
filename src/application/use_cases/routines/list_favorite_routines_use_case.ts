import type { RoutineApi } from "@/application/ports/routine_api"
import type { Routine } from "@/domain/entities/routine"
import type { Page } from "@/domain/value_objects/page"

export class ListFavoriteRoutinesUseCase {
  readonly routineApi: RoutineApi

  constructor(routineApi: RoutineApi) {
    this.routineApi = routineApi
  }

  execute(params: { cursor?: string; limit?: number }): Promise<Page<Routine>> {
    return this.routineApi.listFavorites(params)
  }
}
