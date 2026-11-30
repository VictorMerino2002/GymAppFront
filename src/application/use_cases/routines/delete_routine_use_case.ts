import type { RoutineApi } from "@/application/ports/routine_api"

export class DeleteRoutineUseCase {
  readonly routineApi: RoutineApi

  constructor(routineApi: RoutineApi) {
    this.routineApi = routineApi
  }

  execute(id: string): Promise<void> {
    return this.routineApi.delete(id)
  }
}
