import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { useProfile } from "@/infrastructure/ui/hooks/use-profile"

export function useProfilePage() {
  const { t } = useTranslation()
  const { data: profile } = useProfile()
  const queryClient = useQueryClient()

  const logoutMutation = useMutation({
    mutationFn: () => dependencies.logoutUseCase.execute(),
    onSettled: () => {
      queryClient.clear()
    },
  })

  const logout = () => {
    logoutMutation.mutate()
  }

  const text = {
    theme: t("profile.theme"),
    language: t("profile.language"),
    logout: t("profile.logout"),
  }

  return {
    username: profile?.username ?? "",
    text,
    isLoggingOut: logoutMutation.isPending,
    logout,
  }
}
