import { api } from "@/lib/apiClient";
import type { Category } from "@/types/api";

export type CategoryInput = { name: string; color: string; icon?: string | null };

export const categoriesApi = {
  list: (groupId: string) => api.get<Category[]>(`/groups/${groupId}/categories`).then((r) => r.data),
  create: (groupId: string, data: CategoryInput) => api.post<Category>(`/groups/${groupId}/categories`, data).then((r) => r.data),
  update: (groupId: string, categoryId: string, data: Partial<CategoryInput>) => api.patch<Category>(`/groups/${groupId}/categories/${categoryId}`, data).then((r) => r.data),
  archive: (groupId: string, categoryId: string) => api.delete(`/groups/${groupId}/categories/${categoryId}`),
};
