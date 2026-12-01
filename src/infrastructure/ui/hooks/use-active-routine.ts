import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { queryKeys } from "./query-keys"

export function useActiveRoutine() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: queryKeys.activeRoutine,
    queryFn: () => dependencies.getActiveRoutineUseCase.execute(),
  })

  const startMutation = useMutation({
    mutationFn: (routineId: string) =>
      dependencies.startActiveRoutineUseCase.execute(routineId),
    onSuccess: (active) => {
      queryClient.setQueryData(queryKeys.activeRoutine, active)
    },
  })

  const stopMutation = useMutation({
    mutationFn: () => dependencies.stopActiveRoutineUseCase.execute(),
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.activeRoutine, null)
    },
  })

  return {
    active: query.data ?? null,
    isLoaded: query.isSuccess,
    start: (routineId: string) => startMutation.mutate(routineId),
    stop: () => stopMutation.mutate(),
    isChanging: startMutation.isPending || stopMutation.isPending,
    changeFailed: startMutation.isError || stopMutation.isError,
  }
}
