import type { ActiveRoutine } from "@/domain/entities/active_routine"

export interface ActiveRoutineApi {
  get(): Promise<ActiveRoutine | null>
  start(routineId: string): Promise<ActiveRoutine>
  stop(): Promise<void>
}
