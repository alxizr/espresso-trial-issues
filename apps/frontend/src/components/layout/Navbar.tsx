import { useEffect, useState } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { Moon, Sun } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

import { supabase } from "@/lib/supabase"
import { useAuthStore } from "@/store/auth.store"
import { useTheme } from "@/components/theme-provider"

export function Navbar() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const clearAuth = useAuthStore((s) => s.clearAuth)
  const { setTheme } = useTheme()
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  )

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"))
    })

    observer.observe(document.documentElement, {
      attributeFilter: ["class"],
      attributes: true,
    })

    return () => observer.disconnect()
  }, [])

  async function handleSignOut() {
    await supabase.auth.signOut()
    clearAuth()
    navigate("/login", { replace: true })
  }

  return (
    <header className="fixed top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <span className="font-semibold text-foreground">Trial Issue Log</span>
        <nav className="flex items-center gap-6">
          <NavLink
            to="/issues"
            className={({ isActive }) =>
              cn(
                "text-sm transition-colors",
                isActive
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )
            }
          >
            Issues
          </NavLink>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              cn(
                "text-sm transition-colors",
                isActive
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )
            }
          >
            Dashboard
          </NavLink>
        </nav>
        <div className="flex items-center gap-3">
          <span className="hidden max-w-[200px] truncate text-sm text-muted-foreground sm:inline">
            {user?.email}
          </span>
          <div className="flex items-center gap-1" aria-label="Theme">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={isDark ? "Use light theme" : "Use dark theme"}
              onClick={() => setTheme(isDark ? "light" : "dark")}
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void handleSignOut()}
          >
            Sign out
          </Button>
        </div>
      </div>
    </header>
  )
}
