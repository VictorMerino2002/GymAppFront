import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { queryKeys } from "./query-keys"

type FavoriteKind = "routines" | "sessions"

type FavoriteChange = {
  id: string
  favorite: boolean
}

const SOURCES = {
  routines: {
    idsKey: queryKeys.favoriteRoutineIds,
    listKey: queryKeys.favoriteRoutines,
    listIds: () => dependencies.listFavoriteRoutineIdsUseCase.execute(),
    setFavorite: (change: FavoriteChange) =>
      dependencies.setRoutineFavoriteUseCase.execute(
        change.id,
        change.favorite
      ),
  },
  sessions: {
    idsKey: queryKeys.favoriteSessionIds,
    listKey: queryKeys.favoriteSessions,
    listIds: () => dependencies.listFavoriteSessionIdsUseCase.execute(),
    setFavorite: (change: FavoriteChange) =>
      dependencies.setSessionFavoriteUseCase.execute(
        change.id,
        change.favorite
      ),
  },
}

function applyChange(ids: string[], change: FavoriteChange): string[] {
  const rest = ids.filter((id) => id !== change.id)
  return change.favorite ? [...rest, change.id] : rest
}

export function useFavorites(kind: FavoriteKind) {
  const queryClient = useQueryClient()
  const source = SOURCES[kind]

  const query = useQuery({
    queryKey: source.idsKey,
    queryFn: source.listIds,
  })

  const mutation = useMutation({
    mutationFn: source.setFavorite,
    onMutate: async (change: FavoriteChange) => {
      await queryClient.cancelQueries({ queryKey: source.idsKey })
      const previous = queryClient.getQueryData<string[]>(source.idsKey)
      queryClient.setQueryData<string[]>(source.idsKey, (ids = []) =>
        applyChange(ids, change)
      )
      return { previous }
    },
    onError: (_error, _change, result) => {
      queryClient.setQueryData(source.idsKey, result?.previous)
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: source.idsKey })
      void queryClient.invalidateQueries({ queryKey: source.listKey })
    },
  })

  const ids = new Set(query.data ?? [])

  return {
    isReady: query.isSuccess,
    isFavorite: (id: string) => ids.has(id),
    toggle: (id: string) => mutation.mutate({ id, favorite: !ids.has(id) }),
  }
}
