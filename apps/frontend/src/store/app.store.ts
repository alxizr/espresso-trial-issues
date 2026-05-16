import { create } from "zustand"

import type { AppImportJobStatus } from "@/lib/api"

type AppStore = {
  importJobId: string | null
  setImportJobId: (id: string | null) => void
  clearImportJob: () => void
  importResult: AppImportJobStatus | null
  setImportResult: (result: AppImportJobStatus | null) => void
  clearImportResult: () => void
}

export const useAppStore = create<AppStore>((set) => ({
  importJobId: null,
  importResult: null,
  setImportJobId: (id) => set({ importJobId: id, importResult: null }),
  clearImportJob: () => set({ importJobId: null }),
  setImportResult: (result) => set({ importResult: result }),
  clearImportResult: () => set({ importResult: null }),
}))
