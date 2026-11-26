import { useQuery } from "@tanstack/react-query"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"

export const PROFILE_QUERY_KEY = ["me"] as const

export function useProfile() {
  return useQuery({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: () => dependencies.getProfileUseCase.execute(),
  })
}
