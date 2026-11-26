import { useQuery } from "@tanstack/react-query"
import { dependencies } from "@/infrastructure/bootstrap/dependencies"
import { queryKeys } from "./query-keys"

export function useProfile() {
  return useQuery({
    queryKey: queryKeys.profile,
    queryFn: () => dependencies.getProfileUseCase.execute(),
  })
}
