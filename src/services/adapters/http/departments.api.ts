import { apiClient } from "@/lib/api-client";

export type ApiDepartment = {
  id: string;
  name: string;
};

export const departmentsHttpApi = {
  list(): Promise<ApiDepartment[]> {
    return apiClient.get<ApiDepartment[]>("/departments");
  },
};