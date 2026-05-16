import type { Session, User } from "@supabase/supabase-js"
import { create } from "zustand"

type AuthStore = {
  session: Session | null
  user: User | null
  isAuthInitialized: boolean
  setAuthInitialized: () => void
  setSession: (session: Session | null) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  session: null,
  user: null,
  isAuthInitialized: false,
  setAuthInitialized: () => set({ isAuthInitialized: true }),
  setSession: (session) => set({ session, user: session?.user ?? null }),
  clearAuth: () => set({ session: null, user: null }),
}))
