import type { WorkoutStorage } from "@/application/ports/workout_storage"
import type { Workout } from "@/domain/entities/workout"

const STORAGE_KEY = "gym.workout"

function isWorkout(value: unknown): value is Workout {
  if (typeof value !== "object" || value === null) {
    return false
  }
  const candidate = value as Partial<Workout>
  return (
    typeof candidate.sessionId === "string" &&
    typeof candidate.phase === "string" &&
    typeof candidate.exerciseIndex === "number" &&
    typeof candidate.setIndex === "number"
  )
}

export class LocalWorkoutStorage implements WorkoutStorage {
  load(): Workout | null {
    try {
      const parsed: unknown = JSON.parse(
        localStorage.getItem(STORAGE_KEY) ?? "null"
      )
      return isWorkout(parsed) ? parsed : null
    } catch {
      return null
    }
  }

  save(workout: Workout): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workout))
  }

  clear(): void {
    localStorage.removeItem(STORAGE_KEY)
  }
}
