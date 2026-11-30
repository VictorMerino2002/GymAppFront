import type { RoutineApi } from "@/application/ports/routine_api"

export class SetRoutineFavoriteUseCase {
  readonly routineApi: RoutineApi

  constructor(routineApi: RoutineApi) {
    this.routineApi = routineApi
  }

  execute(id: string, favorite: boolean): Promise<void> {
    return favorite
      ? this.routineApi.addFavorite(id)
      : this.routineApi.removeFavorite(id)
  }
}
