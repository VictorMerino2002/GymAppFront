export type SkeletonVariant = "grid" | "cards" | "list" | "page" | "detail"

export type SkeletonProps = {
  variant: SkeletonVariant
  label: string
  count?: number
}

const DEFAULT_COUNT: Record<SkeletonVariant, number> = {
  grid: 8,
  cards: 6,
  list: 4,
  page: 4,
  detail: 3,
}

export function useSkeleton({ variant, label, count }: SkeletonProps) {
  const items = Array.from(
    { length: count ?? DEFAULT_COUNT[variant] },
    (_, index) => `skeleton-${index}`
  )

  return {
    label,
    variant,
    items,
    hasHero: variant === "page" || variant === "detail",
    hasStats: variant === "page",
    hasMedia: variant === "grid",
    hasAvatar: variant === "list",
  }
}
