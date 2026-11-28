import type { UserProfile } from "@/features/innovation-hub/domain/types";
import { apiClient } from "@/lib/api-client";

export type ApiUserStatus = "PENDING_INVITE" | "ACTIVE" | "INACTIVE";

export type ApiUserListItem = {
  id: string;
  email: string;
  name: string | null;
  profile: UserProfile;
  status: ApiUserStatus;
  departmentId: string;
};

export type CreateInviteInput = {
  email: string;
  name?: string;
  profile: UserProfile;
  departmentId: string;
};

export type CreateInviteResult = {
  userId: string;
  email: string;
  inviteLink: string;
  expiresAt: string;
};

export const usersHttpApi = {
  list(): Promise<ApiUserListItem[]> {
    return apiClient.get<ApiUserListItem[]>("/users");
  },

  createInvite(body: CreateInviteInput): Promise<CreateInviteResult> {
    return apiClient.post<CreateInviteResult>("/users/invites", body);
  },
};