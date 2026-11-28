import { useQuery } from "@tanstack/react-query";

import type { Department } from "@/features/innovation-hub/domain/types";
import { env } from "@/config/env";
import { useDemoStore } from "@/services/adapters/demo/demo-store";
import { departmentsHttpApi } from "@/services/adapters/http/departments.api";

export const departmentQueryKeys = {
  all: ["departments"] as const,
  list: () => [...departmentQueryKeys.all, "list"] as const,
};

const demoDepartmentService = {
  list() {
    return useDemoStore.getState().departments;
  },

  getById(id: string) {
    return useDemoStore.getState().departments.find((d) => d.id === id);
  },

  upsert(department: Department) {
    useDemoStore.getState().upsertDepartment(department);
  },

  useList(): Department[] {
    return useDemoStore((s) => s.departments);
  },
};

const httpDepartmentService = {
  list(): Promise<Pick<Department, "id" | "name">[]> {
    return departmentsHttpApi.list();
  },

  getById(_id: string) {
    return undefined;
  },

  upsert(_department: Department) {
    /* fase posterior */
  },

  useList(): Pick<Department, "id" | "name">[] {
    const q = useQuery({
      queryKey: departmentQueryKeys.list(),
      queryFn: () => departmentsHttpApi.list(),
    });
    return q.data ?? [];
  },
};

export const departmentService = env.useMockApi ? demoDepartmentService : httpDepartmentService;