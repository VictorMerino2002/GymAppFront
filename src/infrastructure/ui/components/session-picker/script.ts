import { useInfiniteQuery } from "@tanstack/react-query"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { totalSets, type Session } from "@/domain/entities/session"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import { pluralForm } from "@/infrastructure/ui/lib/format"

const PAGE_SIZE = 20
const SCOPES = ["mine", "favorites", "explore"] as const

type Scope = (typeof SCOPES)[number]

export type SessionPickerProps = {
  addedIds: string[]
  onPick: (session: Session) => void
}

function fetchSessions(scope: Scope, authorId: string | undefined) {
  return (cursor: string | undefined) => {
    if (scope === "favorites") {
      return dependencies.listFavoriteSessionsUseCase.execute({
        cursor,
        limit: PAGE_SIZE,
      })
    }
    return dependencies.listSessionsUseCase.execute({
      authorId: scope === "mine" ? authorId : undefined,
      cursor,
      limit: PAGE_SIZE,
    })
  }
}

export function useSessionPicker({ addedIds, onPick }: SessionPickerProps) {
  const { t } = useTranslation()
  const { data: profile } = useProfile()
  const [scope, setScope] = useState<Scope>("mine")
  const authorId = profile?.id

  const query = useInfiniteQuery({
    queryKey: queryKeys.sessions(
      scope,
      scope === "mine" ? authorId : undefined
    ),
    queryFn: ({ pageParam }) => fetchSessions(scope, authorId)(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
    enabled: scope !== "mine" || authorId !== undefined,
  })

  const tabs = SCOPES.map((id) => ({
    id,
    label: t(`training.tabs.${id}`),
    selected: id === scope,
    select: () => setScope(id),
  }))

  const added = new Set(addedIds)

  const toItem = (session: Session) => ({
    id: session.id,
    name: session.name,
    summary: added.has(session.id)
      ? t("sessionPicker.added")
      : t("training.sessionSummary", {
          exercises: t(
            `training.exercisesCount.${pluralForm(session.exercises.length)}`,
            { count: session.exercises.length }
          ),
          sets: t(`training.setsCount.${pluralForm(totalSets(session))}`, {
            count: totalSets(session),
          }),
        }),
    isAdded: added.has(session.id),
    author:
      session.author.user_id === authorId
        ? t("training.byYou")
        : t("training.byAuthor", { name: session.author.user_name }),
    addLabel: t("sessionPicker.add"),
    addAriaLabel: t("sessionPicker.addSession", { name: session.name }),
    add: () => onPick(session),
  })

  const items = (query.data?.pages ?? [])
    .flatMap((page) => page.items)
    .map(toItem)

  const loadMore = () => {
    void query.fetchNextPage()
  }

  const retry = () => {
    void query.refetch()
  }

  const text = {
    title: t("sessionPicker.title"),
    tabsLabel: t("training.tabsLabel"),
    loading: t("training.loading"),
    loadError: t("training.loadError"),
    retry: t("training.retry"),
    empty: t(`training.empty.${scope}`),
    loadMore: t("training.loadMore"),
  }

  return {
    text,
    tabs,
    items,
    isPending: query.isPending,
    isError: query.isError,
    isEmpty: query.isSuccess && items.length === 0,
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    loadMore,
    retry,
  }
}
