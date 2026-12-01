import { useInfiniteQuery, useQuery } from "@tanstack/react-query"
import { useEffect, useState, type ChangeEvent } from "react"
import { useTranslation } from "react-i18next"
import type { Friend } from "@/domain/entities/social"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { avatarFor } from "@/infrastructure/ui/components/avatar/script"
import type { UserRowData } from "@/infrastructure/ui/components/user-row/script"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import { useFriendshipActions } from "@/infrastructure/ui/hooks/use-friendship-actions"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import {
  describeLastWorkout,
  describeStreak,
} from "@/infrastructure/ui/lib/last-workout"

const SEARCH_DELAY_MS = 300
const SEARCH_LIMIT = 8
const REQUESTS_LIMIT = 100
const FRIENDS_PAGE_SIZE = 50

export function useSocialPage() {
  const { t } = useTranslation()
  const { data: profile } = useProfile()
  const actions = useFriendshipActions()
  const [search, setSearch] = useState("")
  const [debounced, setDebounced] = useState("")

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [search])

  const searchQuery = useQuery({
    queryKey: queryKeys.userSearch(debounced),
    queryFn: () =>
      dependencies.searchUsersUseCase.execute({
        username: debounced,
        limit: SEARCH_LIMIT,
      }),
    enabled: debounced.length > 0,
  })

  const pendingQuery = useQuery({
    queryKey: queryKeys.friends("pending"),
    queryFn: () =>
      dependencies.listFriendsUseCase.execute({
        status: "pending",
        limit: REQUESTS_LIMIT,
      }),
  })

  const friendsQuery = useInfiniteQuery({
    queryKey: queryKeys.friends("accepted"),
    queryFn: ({ pageParam }) =>
      dependencies.listFriendsUseCase.execute({
        status: "accepted",
        cursor: pageParam,
        limit: FRIENDS_PAGE_SIZE,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
  })

  const toRow = (friend: Friend, detail: string | null): UserRowData => ({
    id: friend.user_id,
    to: `/usuarios/${friend.user_id}`,
    avatar: avatarFor(friend),
    name: friend.username,
    detail,
  })

  const friendDetail = (friend: Friend) =>
    [
      describeLastWorkout(t, friend.last_workout_date),
      describeStreak(t, friend.streak_weeks),
    ]
      .filter(Boolean)
      .join(" · ")

  const pending = pendingQuery.data?.items ?? []

  const isBusy = (userId: string) => actions.pendingUserId === userId

  const incoming = pending
    .filter((friend) => !friend.requested_by_me)
    .map((friend) => ({
      row: toRow(friend, t("social.level", { level: friend.level })),
      busy: isBusy(friend.user_id),
      accept: () => actions.accept(friend.user_id),
      reject: () => actions.remove(friend.user_id),
      acceptLabel: t("social.requests.accept"),
      rejectLabel: t("social.requests.reject"),
      acceptAria: t("social.requests.acceptFrom", { name: friend.username }),
      rejectAria: t("social.requests.rejectFrom", { name: friend.username }),
    }))

  const outgoing = pending
    .filter((friend) => friend.requested_by_me)
    .map((friend) => ({
      row: toRow(friend, t("social.requests.waiting")),
      busy: isBusy(friend.user_id),
      cancel: () => actions.remove(friend.user_id),
      cancelLabel: t("social.requests.cancel"),
      cancelAria: t("social.requests.cancelTo", { name: friend.username }),
    }))

  const friends = (friendsQuery.data?.pages ?? [])
    .flatMap((page) => page.items)
    .map((friend) => toRow(friend, friendDetail(friend)))

  const results = (searchQuery.data?.items ?? [])
    .filter((user) => user.id !== profile?.id)
    .map((user) => ({
      id: user.id,
      to: `/usuarios/${user.id}`,
      avatar: avatarFor(user),
      name: user.username,
      detail: null,
    }))

  const onSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value)
  }

  const clearSearch = () => {
    setSearch("")
    setDebounced("")
  }

  const isSearching = debounced.length > 0

  return {
    search,
    onSearchChange,
    clearSearch,
    isSearching,
    searchPending: isSearching && searchQuery.isPending,
    searchFailed: isSearching && searchQuery.isError,
    results,
    noResults: isSearching && searchQuery.isSuccess && results.length === 0,
    incoming,
    outgoing,
    friends,
    friendsPending: friendsQuery.isPending,
    friendsFailed: friendsQuery.isError,
    hasMoreFriends: friendsQuery.hasNextPage,
    loadMoreFriends: () => {
      void friendsQuery.fetchNextPage()
    },
    actionError: actions.failedUserId ? t("social.actionError") : null,
    text: {
      title: t("social.title"),
      searchLabel: t("social.search.label"),
      searchPlaceholder: t("social.search.placeholder"),
      searchClear: t("social.search.clear"),
      searching: t("social.search.searching"),
      searchError: t("social.search.error"),
      noResults: t("social.search.empty"),
      requestsTitle: t("social.requests.title"),
      sentTitle: t("social.requests.sentTitle"),
      friendsTitle: t("social.friends.title", { count: friends.length }),
      friendsEmpty: t("social.friends.empty"),
      friendsLoading: t("social.friends.loading"),
      friendsError: t("social.friends.error"),
      loadMore: t("social.loadMore"),
      leaderboardTitle: t("social.leaderboard.title"),
      leaderboardSubtitle: t("social.leaderboard.subtitle"),
      feedTitle: t("social.feed.title"),
    },
  }
}
