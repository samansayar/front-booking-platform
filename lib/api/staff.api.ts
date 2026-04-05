// src/api/staff.api.ts

import { fetchApi } from "../api"
import type {
  InviteStaffDto,
  RespondInvitationDto,
  StaffMember,
  UpdatePermissionsDto,
} from "@/lib/types"

export async function inviteStaff(token: string, dto: InviteStaffDto) {
  const res = await fetchApi("/api/v1/staff/invite", {
    method: "POST",
    token,
    body: JSON.stringify(dto),
  });
  const r = await res.json();
  if (!res.ok) throw new Error(r.message ?? "INVITE_FAILED");
  return r;
}

export async function fetchMyInvitations(token: string): Promise<StaffInvitation[]> {
  const res = await fetchApi("/api/v1/staff/invitations/me", { token })
  if (!res.ok) throw new Error("FETCH_MY_INVITATIONS_FAILED")
  return res.json()
}

export type MySalonStaffRow = {
  id: string;
  salonId: string;
  userId: string;
  role: string;
  status: string;
  title?: string | null;
  permissions: unknown;
  salon: {
    id: string;
    name: string;
    address?: string | null;
    phone?: string | null;
  };
};

export async function fetchMySalons(token: string): Promise<MySalonStaffRow[]> {
  const res = await fetchApi("/api/v1/staff/my", { token });
  if (!res.ok) throw new Error("FETCH_MY_SALONS_FAILED");
  return res.json();
}

export async function fetchMyInvitationsBySalonId(
  token: string,
  salonId: string
): Promise<StaffInvitation[]> {
  const res = await fetchApi(`/api/v1/staff/salon/${salonId}/invitations/`, {
    token,
  });
  if (!res.ok) throw new Error("FETCH_MY_INVITATIONS_FAILED");
  return res.json();
}

export async function respondInvitation(
  token: string,
  id: string,
  dto: RespondInvitationDto
): Promise<StaffInvitation> {
  const res = await fetchApi(`/api/v1/staff/invitations/${id}/respond`, {
    method: "PATCH",
    token,
    body: JSON.stringify(dto),
  })
  if (!res.ok) throw new Error("RESPOND_INVITATION_FAILED")
  return res.json()
}

export async function fetchSalonStaff(salonId: string): Promise<StaffMember[]> {
  const res = await fetchApi(`/api/v1/staff/salon/${salonId}`)
  if (!res.ok) throw new Error("FETCH_SALON_STAFF_FAILED")
  return res.json()
}

export async function updateStaffPermissions(
  token: string,
  id: string,
  dto: UpdatePermissionsDto
): Promise<StaffMember> {
  const res = await fetchApi(`/api/v1/staff/${id}/permissions`, {
    method: "PATCH",
    token,
    body: JSON.stringify(dto),
  })
  if (!res.ok) throw new Error("UPDATE_PERMISSIONS_FAILED")
  return res.json()
}

export interface Staff {
  id: string;
  userId: string;
  salonId: string;
  role: "STAFF" | "MANAGER";
  status: "ACCEPTED" | "REJECTED";
  title?: string;
  permissions: string[];
  user: {
    id: string;
    name: string;
    mobile: string;
    avatar?: string;
  };
  createdAt: string;
}

export interface StaffInvitation {
  id: string;
  salonId: string;
  mobile: string;
  title?: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED";
  permissions: string[];
  invitedUserId?: string;
  createdAt: string;
  updatedAt: string;
}

export async function updateStaffRole(
  staffId: string,
  role: "STAFF" | "MANAGER",
  token: string
): Promise<Staff> {
 const res = await fetchApi(`/api/v1/staff/${staffId}/role`, {
    method: "PATCH",
    token,
    body: JSON.stringify({ role }),
  });
  if (!res.ok) throw new Error("UPDATE_ROLE_FAILED");
  return res.json();
}

export async function updateStaffStatus(
  staffId: string,
  status: "ACCEPTED" | "REJECTED",
  token: string
): Promise<Staff> {
 const res = await fetchApi(`/api/v1/staff/${staffId}/status`, {
    method: "PATCH",
    token,
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("UPDATE_STATUS_FAILED");
  return res.json();
}

export async function removeStaff(staffId: string, token: string): Promise<void> {
 const res = await fetchApi(`/api/v1/staff/${staffId}`, {
    method: "DELETE",
    token
  });
  if (!res.ok) throw new Error("REMOVE_STAFF_FAILED");
}

export async function cancelInvitation(invitationId: string, token: string): Promise<void> {
 const res = await fetchApi(`/api/v1/staff/invitations/${invitationId}`, {
    method: "DELETE",
    token
  });
  if (!res.ok) throw new Error("CANCEL_INVITATION_FAILED");
}

export async function resendInvitation(
  invitationId: string,
  token: string
): Promise<StaffInvitation> {
 const res = await fetchApi(`/api/v1/staff/invitations/${invitationId}/resend`, {
    method: "POST",
    token
  });
  if (!res.ok) throw new Error("RESEND_INVITATION_FAILED");
  return res.json();
}
