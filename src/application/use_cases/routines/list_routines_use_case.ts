import type {
  ListRoutinesParams,
  RoutineApi,
} from "@/application/ports/routine_api"
import type { Routine } from "@/domain/entities/routine"
import type { Page } from "@/domain/value_objects/page"

export class ListRoutinesUseCase {
  readonly routineApi: RoutineApi

  constructor(routineApi: RoutineApi) {
    this.routineApi = routineApi
  }

  execute(params: ListRoutinesParams): Promise<Page<Routine>> {
    return this.routineApi.list(params)
  }
}
