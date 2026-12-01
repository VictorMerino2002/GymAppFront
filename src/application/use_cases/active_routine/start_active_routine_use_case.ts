import type { ActiveRoutineApi } from "@/application/ports/active_routine_api"
import type { ActiveRoutine } from "@/domain/entities/active_routine"

export class StartActiveRoutineUseCase {
  readonly activeRoutineApi: ActiveRoutineApi

  constructor(activeRoutineApi: ActiveRoutineApi) {
    this.activeRoutineApi = activeRoutineApi
  }

  execute(routineId: string): Promise<ActiveRoutine> {
    return this.activeRoutineApi.start(routineId)
  }
}
