import type { ActiveRoutineApi } from "@/application/ports/active_routine_api"
import type { ActiveRoutine } from "@/domain/entities/active_routine"

export class GetActiveRoutineUseCase {
  readonly activeRoutineApi: ActiveRoutineApi

  constructor(activeRoutineApi: ActiveRoutineApi) {
    this.activeRoutineApi = activeRoutineApi
  }

  execute(): Promise<ActiveRoutine | null> {
    return this.activeRoutineApi.get()
  }
}
