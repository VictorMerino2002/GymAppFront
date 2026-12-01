import type { Equipment } from "@/domain/value_objects/equipment"
import type { ExerciseCategory } from "@/domain/value_objects/exercise_category"
import type { Muscle } from "@/domain/value_objects/muscle"

export type Exercise = {
  id: string
  name: string
  category: ExerciseCategory
  primary_muscles: Muscle[]
  secondary_muscles: Muscle[]
  equipment: Equipment[]
  description: string
  instructions: string[]
  video_url: string | null
  img_url: string | null
}

export type ExerciseFilters = {
  name?: string
  category?: ExerciseCategory
  muscle?: Muscle
  equipment?: Equipment
}
