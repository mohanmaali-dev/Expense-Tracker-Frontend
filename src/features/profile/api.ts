import { api } from "@/lib/apiClient";
import type { User } from "@/types/api";

export const profileApi = {
  update: (full_name: string) => api.patch<User>("/users/me", { full_name }).then((r) => r.data),
};
