import type { Routine, SessionRef } from "./routine"

export type ActiveRoutine = {
  routine: Routine
  started_on: string
  current_week: number
  total_weeks: number
  finished: boolean
  sessions_completed: number
  next_position: number | null
  next_session: SessionRef | null
}

export function weekProgress(active: ActiveRoutine): number {
  if (active.total_weeks <= 0) {
    return 0
  }
  const done = Math.min(active.current_week - 1, active.total_weeks)
  return Math.round((Math.max(done, 0) / active.total_weeks) * 100)
}
