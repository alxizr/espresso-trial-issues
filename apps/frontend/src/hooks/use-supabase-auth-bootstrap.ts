import { useEffect } from "react"
import { toast } from "sonner"

import { supabase } from "@/lib/supabase"
import { useAuthStore } from "@/store/auth.store"

export function useSupabaseAuthBootstrap() {
  const setSession = useAuthStore((s) => s.setSession)
  const setAuthInitialized = useAuthStore((s) => s.setAuthInitialized)

  useEffect(() => {
    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          throw error
        }
        setSession(data.session)
      })
      .catch((error: Error) => {
        setSession(null)
        toast.error(`Could not restore your session: ${error.message}`)
      })
      .finally(() => {
        setAuthInitialized()
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [setAuthInitialized, setSession])
}
