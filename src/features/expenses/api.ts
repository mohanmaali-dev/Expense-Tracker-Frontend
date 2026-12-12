import { api } from "@/lib/apiClient";
import type { Expense, SplitType } from "@/types/api";

export type ExpenseInput = {
  title: string;
  description?: string | null;
  amount: number;
  expense_date: string;
  category_id: string;
  paid_by: string;
  split_type: SplitType;
  splits: { user_id: string; value: number | null }[];
};

export const expensesApi = {
  list: (groupId: string) => api.get<Expense[]>(`/groups/${groupId}/expenses`).then((r) => r.data),
  get: (groupId: string, expenseId: string) => api.get<Expense>(`/groups/${groupId}/expenses/${expenseId}`).then((r) => r.data),
  create: (groupId: string, data: ExpenseInput) => api.post<Expense>(`/groups/${groupId}/expenses`, data).then((r) => r.data),
  update: (groupId: string, expenseId: string, data: ExpenseInput) => api.put<Expense>(`/groups/${groupId}/expenses/${expenseId}`, data).then((r) => r.data),
  remove: (groupId: string, expenseId: string) => api.delete(`/groups/${groupId}/expenses/${expenseId}`),
};
