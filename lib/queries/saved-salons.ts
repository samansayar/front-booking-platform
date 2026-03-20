import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { fetchApi } from "../api"
import { useAuthStore } from "../store/auth-store"

export interface SavedSalon {
  id: string
  salonId: string
  createdAt: string
  salon: {
    id: string
    name: string
    profileImageUrl?: string
    address?: string
    city?: string
  }
}

async function fetchSavedSalons(token: string, page = 1, limit = 10) {
  const res = await fetchApi(
    `/api/v1/saved-salons?page=${page}&limit=${limit}`,
    { token }
  )

  if (!res.ok) throw new Error("FETCH_SAVED_SALONS_FAILED")

  return res.json()
}

async function saveSalon(token: string, salonId: string) {
  const res = await fetchApi("/api/v1/saved-salons", {
    method: "POST",
    token,
    body: JSON.stringify({ salonId }),
  })

  if (!res.ok) throw new Error("SAVE_SALON_FAILED")

  return res.json()
}

async function removeSavedSalon(token: string, salonId: string) {
  const res = await fetchApi(`/api/v1/saved-salons/${salonId}`, {
    method: "DELETE",
    token,
  })

  if (!res.ok) throw new Error("REMOVE_SAVED_SALON_FAILED")

  return res.json()
}

async function checkSalonSaved(token: string, salonId: string) {
  const res = await fetchApi(`/api/v1/saved-salons/${salonId}/check`, {
    token,
  })

  if (!res.ok) throw new Error("CHECK_SAVED_SALON_FAILED")

  return res.json()
}

export function useSavedSalonsQuery(page = 1, limit = 10) {
  const token = useAuthStore((s) => s.token)

  return useQuery({
    queryKey: ["saved-salons", page, limit, token],
    queryFn: () => fetchSavedSalons(token!, page, limit),
    enabled: !!token,
    staleTime: 20000,
  })
}

export function useCheckSavedSalonQuery(salonId?: string) {
  const token = useAuthStore((s) => s.token)

  return useQuery({
    queryKey: ["saved-salon-check", salonId, token],
    queryFn: () => checkSalonSaved(token!, salonId!),
    enabled: !!token && !!salonId,
    staleTime: 20000,
  })
}

export function useSaveSalonMutation() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (salonId: string) => saveSalon(token!, salonId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-salons"] })
    },
  })
}

export function useRemoveSavedSalonMutation() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (salonId: string) => removeSavedSalon(token!, salonId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-salons"] })
    },
  })
}
