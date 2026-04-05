import { fetchApi } from "../api"

export interface UpdateProfileDto {
  name?: string
  mobile?: string
}

export interface UserProfile {
  id: string
  name?: string
  mobile: string
  role: string
  photo?: string
  createdAt: string
}

export async function updateProfile(
  token: string,
  dto: UpdateProfileDto
): Promise<UserProfile> {

  const res = await fetchApi("/api/v1/users/me/profile", {
    method: "PATCH",
    token,
    body: JSON.stringify(dto),
  })

  const r = await res.json()

  if (!res.ok) throw new Error(r.message || "UPDATE_PROFILE_FAILED")

  return r
}

export async function uploadProfileImage(
  token: string,
  file: File
): Promise<UserProfile> {

  const form = new FormData()
  form.append("profileImage", file)

  const res = await fetchApi("/api/v1/users/me/profile-image", {
    method: "PUT",
    token,
    body: form,
  })

  const r = await res.json()

  if (!res.ok) throw new Error(r.message || "UPLOAD_PROFILE_IMAGE_FAILED")

  return r
}
