import type { FavoriteButtonData } from "@/infrastructure/ui/components/favorite-button/script"
import type { DifficultyLevel } from "@/domain/value_objects/difficulty_level"

export type RoutineCardData = {
  id: string
  to: string
  title: string
  description: string
  level: { id: DifficultyLevel; label: string }
  meta: string[]
  favorite: FavoriteButtonData
}
