import { useMutation, useQueryClient } from "@tanstack/react-query"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { ApiError } from "@/infrastructure/http/api_error"
import { queryKeys } from "./query-keys"

type FriendshipAction = "send" | "accept" | "remove"

const ACTIONS: Record<FriendshipAction, (userId: string) => Promise<void>> = {
  send: (userId) => dependencies.sendFriendRequestUseCase.execute(userId),
  accept: (userId) => dependencies.acceptFriendRequestUseCase.execute(userId),
  remove: (userId) => dependencies.removeFriendshipUseCase.execute(userId),
}

export function useFriendshipActions() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: ({
      action,
      userId,
    }: {
      action: FriendshipAction
      userId: string
    }) => ACTIONS[action](userId),
    onSettled: (_result, _error, { userId }) => {
      void queryClient.invalidateQueries({ queryKey: ["friends"] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.user(userId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.leaderboard })
      void queryClient.invalidateQueries({ queryKey: queryKeys.feed })
    },
  })

  const run = (action: FriendshipAction) => (userId: string) =>
    mutation.mutate({ action, userId })

  const error = mutation.error
  const isConflict = error instanceof ApiError && error.status === 409

  return {
    send: run("send"),
    accept: run("accept"),
    remove: run("remove"),
    pendingUserId: mutation.isPending ? mutation.variables.userId : null,
    failedUserId: mutation.isError ? mutation.variables.userId : null,
    isConflict,
  }
}
