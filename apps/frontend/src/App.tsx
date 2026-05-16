import { QueryClientProvider } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { RouterProvider } from "react-router-dom"
import { Toaster } from "sonner"

import { ThemeProvider } from "@/components/theme-provider"
import { useSupabaseAuthBootstrap } from "@/hooks/use-supabase-auth-bootstrap"
import { queryClient } from "@/lib/query-client"
import { router } from "@/router"

export function App() {
  useSupabaseAuthBootstrap()

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system">
        <RouterProvider router={router} />
        <Toaster richColors position="top-right" />
      </ThemeProvider>
      {import.meta.env.DEV ? (
        <ReactQueryDevtools initialIsOpen={false} />
      ) : null}
    </QueryClientProvider>
  )
}
