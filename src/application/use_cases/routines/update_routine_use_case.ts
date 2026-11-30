import type { RoutineApi } from "@/application/ports/routine_api"
import type { Routine } from "@/domain/entities/routine"
import type { RoutineInput } from "@/domain/entities/routine_draft"

export class UpdateRoutineUseCase {
  readonly routineApi: RoutineApi

  constructor(routineApi: RoutineApi) {
    this.routineApi = routineApi
  }

  execute(id: string, input: RoutineInput): Promise<Routine> {
    return this.routineApi.update(id, input)
  }
}
