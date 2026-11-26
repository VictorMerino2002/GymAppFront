import { Navigate, Outlet } from "react-router"
import { usePublicOnly } from "./script"

export function PublicOnly() {
  const { isAuthenticated, destination } = usePublicOnly()
  return isAuthenticated ? <Navigate to={destination} replace /> : <Outlet />
}
