import type { ActiveRoutineApi } from "@/application/ports/active_routine_api"

export class StopActiveRoutineUseCase {
  readonly activeRoutineApi: ActiveRoutineApi

  constructor(activeRoutineApi: ActiveRoutineApi) {
    this.activeRoutineApi = activeRoutineApi
  }

  execute(): Promise<void> {
    return this.activeRoutineApi.stop()
  }
}
