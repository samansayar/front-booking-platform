import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { fetchApi } from "../api"
import { useAuthStore } from "../store/auth-store"
import { useExploreStore } from "../store/explore-store"

async function checkSalonSaved(token: string, salonId: string) {
  const res = await fetchApi(`/api/v1/saved-salons/${salonId}/check`, { token })
  if (!res.ok) throw new Error("CHECK_SAVED_SALON_FAILED")
  return res.json()
}

async function fetchSavedSalons(token: string, page = 1, limit = 10) {
    const res = await fetchApi(
      `/api/v1/saved-salons?page=${page}&limit=${limit}`,
      { token }
    )

    if (!res.ok) throw new Error("FETCH_SAVED_SALONS_FAILED")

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


export async function removeSavedSalon(token: string, salonId: string) {
  const res = await fetchApi(`/api/v1/saved-salons/${salonId}`, {
    method: "DELETE",
    token,
  })

  if (!res.ok) throw new Error("REMOVE_SAVED_SALON_FAILED")
  return res.json()
}

export function useCheckSavedSalonQuery(salonId?: string) {
  const token = useAuthStore((s) => s.token)

  return useQuery({
    queryKey: ["saved-salon", salonId],
    queryFn: () => checkSalonSaved(token!, salonId!),
    enabled: !!token && !!salonId,
    staleTime: 20000,
  })
}

async function saveSalon(token: string, salonId: string) {
    const res = await fetchApi("/api/v1/saved-salons", {
      method: "POST",
      token,
      body: JSON.stringify({ salonId }),
    })
    if (!res.ok) throw new Error()
    return res.json()
  }

  async function removeSalon(token: string, salonId: string) {
    const res = await fetchApi(`/api/v1/saved-salons/${salonId}`, {
      method: "DELETE",
      token,
    })
    if (!res.ok) throw new Error()
    return res.json()
  }

  export function useToggleSavedSalonMutation() {
    const token = useAuthStore((s) => s.token)
    const queryClient = useQueryClient()
    const toggleLocal = useExploreStore((s) => s.toggleSaveSalon) // ← NEW

    return useMutation({
      mutationFn: async ({ salonId, isSaved }: { salonId: string; isSaved: boolean }) => {
        if (isSaved) return removeSalon(token!, salonId)
        return saveSalon(token!, salonId)
      },

      onMutate: async ({ salonId, isSaved }) => {
        await queryClient.cancelQueries({ queryKey: ["saved-salon", salonId] })

        const previousState = queryClient.getQueryData(["saved-salon", salonId])

        // Optimistic
        queryClient.setQueryData(["saved-salon", salonId], {
          saved: !isSaved,
        })

        toggleLocal(salonId) // ← NEW, Instant UI update

        return { previousState }
      },

      onError: (_err, variables, context) => {
        if (context?.previousState) {
          queryClient.setQueryData(["saved-salon", variables.salonId], context.previousState)
        }

        // roll back ExploreStore
        toggleLocal(variables.salonId) // ← rollback
      },

      onSettled: (_data, _err, variables) => {
        queryClient.invalidateQueries({ queryKey: ["saved-salon", variables.salonId] })
        queryClient.invalidateQueries({ queryKey: ["saved-salons"] })
      },
    })
  }
