import type { FavoriteButtonData } from "@/infrastructure/ui/components/favorite-button/script"

export type SessionCardData = {
  id: string
  name: string
  to: string
  summary: string
  author: string
  muscles: { id: string; label: string }[]
  startTo: string
  startLabel: string
  favorite: FavoriteButtonData
  edit: { to: string; label: string; ariaLabel: string } | null
}
