import type { Department } from "@/features/innovation-hub/domain/types";
import { useDemoStore } from "@/services/adapters/demo/demo-store";

export const departmentService = {
  list() {
    return useDemoStore.getState().departments;
  },

  getById(id: string) {
    return useDemoStore.getState().departments.find((d) => d.id === id);
  },

  upsert(department: Department) {
    useDemoStore.getState().upsertDepartment(department);
  },
};