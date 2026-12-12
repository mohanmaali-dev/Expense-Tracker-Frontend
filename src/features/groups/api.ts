import { api } from "@/lib/apiClient";
import type { Group, GroupRole, Member } from "@/types/api";

export type GroupInput = { name: string; description?: string | null; currency: string };

export const groupsApi = {
  list: () => api.get<Group[]>("/groups").then((r) => r.data),
  get: (groupId: string) => api.get<Group>(`/groups/${groupId}`).then((r) => r.data),
  create: (data: GroupInput) => api.post<Group>("/groups", data).then((r) => r.data),
  update: (groupId: string, data: Partial<Pick<GroupInput, "name" | "description">>) => api.patch<Group>(`/groups/${groupId}`, data).then((r) => r.data),
  remove: (groupId: string) => api.delete(`/groups/${groupId}`),
  members: (groupId: string) => api.get<Member[]>(`/groups/${groupId}/members`).then((r) => r.data),
  addMember: (groupId: string, data: { email: string; role: GroupRole }) => api.post<Member>(`/groups/${groupId}/members`, data).then((r) => r.data),
  updateMember: (groupId: string, memberId: string, role: GroupRole) => api.patch<Member>(`/groups/${groupId}/members/${memberId}`, { role }).then((r) => r.data),
  removeMember: (groupId: string, memberId: string) => api.delete(`/groups/${groupId}/members/${memberId}`),
};
