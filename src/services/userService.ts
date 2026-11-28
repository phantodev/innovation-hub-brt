import { useQuery, useQueryClient } from "@tanstack/react-query";

import type { User } from "@/features/innovation-hub/domain/types";
import { env } from "@/config/env";
import { useDemoStore } from "@/services/adapters/demo/demo-store";
import {
  usersHttpApi,
  type ApiUserListItem,
  type CreateInviteInput,
  type CreateInviteResult,
} from "@/services/adapters/http/users.api";

export const userQueryKeys = {
  all: ["users"] as const,
  list: () => [...userQueryKeys.all, "list"] as const,
};

function mapApiUser(row: ApiUserListItem): User {
  const status =
    row.status === "PENDING_INVITE"
      ? "INACTIVE"
      : row.status === "ACTIVE"
        ? "ACTIVE"
        : "INACTIVE";
  return {
    id: row.id,
    name: row.name ?? row.email,
    email: row.email,
    departmentId: row.departmentId,
    profile: row.profile,
    status,
  };
}

const demoUserService = {
  list() {
    return useDemoStore.getState().users;
  },

  getById(id: string) {
    return useDemoStore.getState().users.find((u) => u.id === id);
  },

  upsert(user: User) {
    useDemoStore.getState().upsertUser(user);
  },

  async createInvite(_input: CreateInviteInput): Promise<CreateInviteResult> {
    throw new Error("USER_INVITE_MOCK_ONLY");
  },

  useList(): User[] {
    return useDemoStore((s) => s.users);
  },

  useListWithStatus(): (User & { apiStatus?: ApiUserListItem["status"] })[] {
    return useDemoStore((s) => s.users);
  },
} as const;

const httpUserService = {
  list(): Promise<User[]> {
    return usersHttpApi.list().then((rows) => rows.map(mapApiUser));
  },

  getById(id: string): User | undefined {
    return undefined;
  },

  upsert(_user: User) {
    /* edição via API — fase posterior */
  },

  createInvite(input: CreateInviteInput): Promise<CreateInviteResult> {
    return usersHttpApi.createInvite(input);
  },

  useList(): User[] {
    const q = useQuery({
      queryKey: userQueryKeys.list(),
      queryFn: () => usersHttpApi.list(),
    });
    return (q.data ?? []).map(mapApiUser);
  },

  useListWithStatus(): (User & { apiStatus?: ApiUserListItem["status"] })[] {
    const q = useQuery({
      queryKey: userQueryKeys.list(),
      queryFn: () => usersHttpApi.list(),
    });
    return (q.data ?? []).map((row) => ({ ...mapApiUser(row), apiStatus: row.status }));
  },

};

export const userService = env.useMockApi ? demoUserService : httpUserService;