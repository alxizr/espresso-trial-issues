import { createClient } from "@supabase/supabase-js"

const url =
  import.meta.env.VITE_SUPABASE_URL ?? "https://placeholder.supabase.co"
const anon =
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  "placeholder-anon-key"

export const supabase = createClient(url, anon, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
})
