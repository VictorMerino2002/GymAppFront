import { useInfiniteQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import type { FeedItem } from "@/domain/entities/social"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { avatarFor } from "@/infrastructure/ui/components/avatar/script"
import { queryKeys } from "@/infrastructure/ui/hooks/query-keys"
import {
  capitalize,
  formatNumber,
  formatRelativeTime,
} from "@/infrastructure/ui/lib/format"

export type FeedListProps = {
  pageSize?: number
  paginate?: boolean
}

const DEFAULT_PAGE_SIZE = 20

export function useFeedList({
  pageSize = DEFAULT_PAGE_SIZE,
  paginate = true,
}: FeedListProps) {
  const { t } = useTranslation()

  const query = useInfiniteQuery({
    queryKey: [...queryKeys.feed, pageSize],
    queryFn: ({ pageParam }) =>
      dependencies.getFeedUseCase.execute({
        cursor: pageParam,
        limit: pageSize,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
  })

  const describe = (item: FeedItem) => {
    switch (item.type) {
      case "session_completed":
        return {
          action: t("social.feed.sessionCompleted"),
          target: item.session_name,
          badge: t("social.feed.sessionBadge"),
          kind: "session",
        }
      case "personal_record":
        return {
          action: t("social.feed.personalRecord"),
          target: capitalize(item.exercise_name),
          badge:
            item.weight_kg > 0
              ? t("social.feed.recordBadge", {
                  weight: formatNumber(item.weight_kg),
                  reps: item.reps,
                })
              : t("social.feed.recordRepsBadge", { reps: item.reps }),
          kind: "record",
        }
      case "level_up":
        return {
          action: t("social.feed.levelUp"),
          target: t("social.feed.level", { level: item.level }),
          badge: t("social.feed.levelBadge", { level: item.level }),
          kind: "level",
        }
    }
  }

  const items = (query.data?.pages ?? [])
    .flatMap((page) => page.items)
    .map((item) => ({
      id: item.id,
      to: `/usuarios/${item.user_id}`,
      avatar: avatarFor(item),
      username: item.username,
      time: formatRelativeTime(item.created_at),
      ...describe(item),
    }))

  return {
    items,
    isPending: query.isPending,
    isError: query.isError,
    isEmpty: query.isSuccess && items.length === 0,
    hasMore: paginate && query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    loadMore: () => {
      void query.fetchNextPage()
    },
    retry: () => {
      void query.refetch()
    },
    text: {
      loading: t("social.feed.loading"),
      loadError: t("social.feed.loadError"),
      retry: t("social.retry"),
      empty: t("social.feed.empty"),
      loadMore: t("social.loadMore"),
    },
  }
}
