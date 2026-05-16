import { Navigate, Outlet, useLocation } from "react-router-dom"

import { useAuthStore } from "@/store/auth.store"

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const session = useAuthStore((s) => s.session)
  const authInitialized = useAuthStore((s) => s.isAuthInitialized)
  const location = useLocation()

  if (!authInitialized) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background p-6">
        <div className="rounded-lg border bg-card px-6 py-4 text-sm text-muted-foreground">
          Checking your session...
        </div>
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children ? <>{children}</> : <Outlet />
}
