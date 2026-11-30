import type { Workout } from "@/domain/entities/workout"

export interface WorkoutStorage {
  load(): Workout | null
  save(workout: Workout): void
  clear(): void
}
