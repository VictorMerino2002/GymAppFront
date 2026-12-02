import { CalendarDays, Dumbbell, House, Play, User, Users } from "lucide-react"
import { useTranslation } from "react-i18next"
import { useLocation, useNavigation } from "react-router"
import { avatarFor } from "@/infrastructure/ui/components/avatar/script"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"
import { formatNumber } from "@/infrastructure/ui/lib/format"

const SIDEBAR_ITEMS = [
  { to: "/", labelKey: "nav.home", icon: House, end: true },
  { to: "/train", labelKey: "nav.training", icon: Play, end: false },
  { to: "/exercises", labelKey: "nav.exercises", icon: Dumbbell, end: false },
  { to: "/routines", labelKey: "nav.routines", icon: CalendarDays, end: false },
  { to: "/social", labelKey: "nav.social", icon: Users, end: false },
  { to: "/profile", labelKey: "nav.profile", icon: User, end: false },
] as const

const TAB_ITEMS = [
  { to: "/", labelKey: "nav.home", icon: House, end: true, featured: false },
  {
    to: "/exercises",
    labelKey: "nav.exercises",
    icon: Dumbbell,
    end: false,
    featured: false,
  },
  {
    to: "/train",
    labelKey: "nav.training",
    icon: Play,
    end: false,
    featured: true,
  },
  {
    to: "/routines",
    labelKey: "nav.routines",
    icon: CalendarDays,
    end: false,
    featured: false,
  },
  {
    to: "/social",
    labelKey: "nav.social",
    icon: Users,
    end: false,
    featured: false,
  },
] as const

export function useAppLayout() {
  const { t } = useTranslation()
  const navigation = useNavigation()
  const location = useLocation()
  const { data: profile } = useProfile()

  const sidebarItems = SIDEBAR_ITEMS.map((item) => ({
    ...item,
    label: t(item.labelKey),
  }))

  const tabItems = TAB_ITEMS.map((item) => ({
    ...item,
    label: t(item.labelKey),
  }))

  const user = profile
    ? {
        avatar: avatarFor(profile),
        username: profile.username,
        summary: t("layout.userSummary", {
          level: profile.stats.level,
          xp: formatNumber(profile.stats.xp),
        }),
      }
    : null

  const text = {
    navLabel: t("nav.main"),
    loading: t("common.loading"),
    profileLabel: t("nav.profile"),
  }

  const isNavigating = navigation.state === "loading"

  return {
    sidebarItems,
    tabItems,
    user,
    text,
    isNavigating,
    pageKey: location.pathname,
  }
}
