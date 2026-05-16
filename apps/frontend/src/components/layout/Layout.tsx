import { Outlet } from "react-router-dom"

import { Navbar } from "./Navbar"

export function Layout() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto max-w-7xl px-4 pt-24 pb-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}
