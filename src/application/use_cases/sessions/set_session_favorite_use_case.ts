import type { SessionApi } from "@/application/ports/session_api"

export class SetSessionFavoriteUseCase {
  readonly sessionApi: SessionApi

  constructor(sessionApi: SessionApi) {
    this.sessionApi = sessionApi
  }

  execute(id: string, favorite: boolean): Promise<void> {
    return favorite
      ? this.sessionApi.addFavorite(id)
      : this.sessionApi.removeFavorite(id)
  }
}
