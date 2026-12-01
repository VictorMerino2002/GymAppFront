import type { AvatarData } from "@/infrastructure/ui/components/avatar/script"

export type UserRowData = {
  id: string
  to: string
  avatar: AvatarData
  name: string
  detail: string | null
}
