import axios from "axios"

import { useAuthStore } from "@/store/auth.store"

import { supabase } from "./supabase"

const base = import.meta.env.VITE_API_URL?.replace(/\/$/, "") ?? ""

export const api = axios.create({
  baseURL: base ? `${base}/api` : "/api",
})

api.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      useAuthStore.getState().clearAuth()
      await supabase.auth.signOut().catch(() => undefined)

      if (window.location.pathname !== "/login") {
        const next = `${window.location.pathname}${window.location.search}${window.location.hash}`
        window.location.assign(`/login?redirect=${encodeURIComponent(next)}`)
      }
    }

    return Promise.reject(error)
  }
)
