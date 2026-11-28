import type { User } from "@/features/innovation-hub/domain/types";
import { useDemoStore } from "@/services/adapters/demo/demo-store";

export const userService = {
  list() {
    return useDemoStore.getState().users;
  },

  getById(id: string) {
    return useDemoStore.getState().users.find((u) => u.id === id);
  },

  upsert(user: User) {
    useDemoStore.getState().upsertUser(user);
  },
};