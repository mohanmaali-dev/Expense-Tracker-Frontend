import { api } from "@/lib/apiClient";
import type { GroupBalances, Settlement } from "@/types/api";

export type SettlementInput = { paid_by: string; paid_to: string; amount: number; settlement_date: string; note?: string | null };

export const settlementsApi = {
  balances: (groupId: string) => api.get<GroupBalances>(`/groups/${groupId}/balances`).then((r) => r.data),
  list: (groupId: string) => api.get<Settlement[]>(`/groups/${groupId}/settlements`).then((r) => r.data),
  create: (groupId: string, data: SettlementInput) => api.post<Settlement>(`/groups/${groupId}/settlements`, data).then((r) => r.data),
  remove: (groupId: string, settlementId: string) => api.delete(`/groups/${groupId}/settlements/${settlementId}`),
};
