import type { RoutineApi } from "@/application/ports/routine_api"
import type { Routine } from "@/domain/entities/routine"

export class GetRoutineUseCase {
  readonly routineApi: RoutineApi

  constructor(routineApi: RoutineApi) {
    this.routineApi = routineApi
  }

  execute(id: string): Promise<Routine> {
    return this.routineApi.get(id)
  }
}
