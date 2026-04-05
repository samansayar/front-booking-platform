import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { updateProfile, uploadProfileImage } from "../api/users"
import { useAuthStore } from "../store/auth-store"

export function useUpdateProfile() {
  const token = useAuthStore(s => s.token)
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (dto: { name?: string; mobile?: string }) =>
      updateProfile(token!, dto),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["me"] })
      toast.success("پروفایل بروزرسانی شد")
    },

    onError: (err: any) => {
      toast.error(err.message || "خطا در بروزرسانی")
    },
  })
}

export function useUploadProfileImage() {
  const token = useAuthStore(s => s.token)
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (file: File) =>
      uploadProfileImage(token!, file),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["me"] })
      toast.success("عکس پروفایل بروزرسانی شد")
    },

    onError: (err: any) => {
      toast.error(err.message || "خطا در آپلود عکس")
    },
  })
}
