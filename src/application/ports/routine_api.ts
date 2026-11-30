import type { Routine } from "@/domain/entities/routine"
import type { Page } from "@/domain/value_objects/page"

export type ListRoutinesParams = {
  authorId?: string
  cursor?: string
  limit?: number
}

export interface RoutineApi {
  list(params: ListRoutinesParams): Promise<Page<Routine>>
  listFavorites(params: {
    cursor?: string
    limit?: number
  }): Promise<Page<Routine>>
  get(id: string): Promise<Routine>
  addFavorite(id: string): Promise<void>
  removeFavorite(id: string): Promise<void>
}
