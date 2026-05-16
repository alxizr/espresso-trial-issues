import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import type { Session, User } from "@supabase/supabase-js"

import { useAuthStore } from "@/store/auth.store"
import { ProtectedRoute } from "./ProtectedRoute"

describe("ProtectedRoute", () => {
  beforeEach(() => {
    useAuthStore.setState({
      session: null,
      user: null,
      isAuthInitialized: true,
    })
  })

  afterEach(() => {
    cleanup()
  })

  it("redirects to login when auth is initialized and no session exists", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <div>Protected</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login</div>} />
        </Routes>
      </MemoryRouter>
    )

    expect(await screen.findByText("Login")).toBeTruthy()
  })

  it("renders protected content when a session exists", async () => {
    const user = { id: "user-1" } as User
    useAuthStore.setState({
      session: { user } as Session,
      user,
      isAuthInitialized: true,
    })

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <div>Protected</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login</div>} />
        </Routes>
      </MemoryRouter>
    )

    expect(await screen.findByText("Protected")).toBeTruthy()
  })
})
