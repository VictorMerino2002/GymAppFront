import { Navigate, Outlet } from "react-router"
import { useRequireAuth } from "./script"

export function RequireAuth() {
  const { isAuthenticated, redirectState } = useRequireAuth()
  return isAuthenticated ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace state={redirectState} />
  )
}
