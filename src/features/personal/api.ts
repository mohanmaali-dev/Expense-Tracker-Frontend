import { api } from "@/lib/apiClient";
import type {
  PersonalCategory,
  PersonalExpense,
  PersonalExpenseSummary,
} from "@/types/api";

export type PersonalExpenseInput = {
  title: string;
  description?: string | null;
  amount: number;
  expense_date: string;
  category_id: string;
};

export type PersonalCategoryInput = {
  name: string;
  color: string;
  icon?: string | null;
};

export type ExpenseFilters = {
  start_date?: string;
  end_date?: string;
  category_id?: string;
  limit?: number;
  offset?: number;
};

export const personalApi = {
  categories: () =>
    api.get<PersonalCategory[]>("/personal/categories").then((response) => response.data),

  createCategory: (data: PersonalCategoryInput) =>
    api.post<PersonalCategory>("/personal/categories", data).then((response) => response.data),

  updateCategory: (categoryId: string, data: Partial<PersonalCategoryInput>) =>
    api
      .patch<PersonalCategory>(`/personal/categories/${categoryId}`, data)
      .then((response) => response.data),

  archiveCategory: (categoryId: string) =>
    api.delete(`/personal/categories/${categoryId}`),

  expenses: (filters: ExpenseFilters = {}) =>
    api
      .get<PersonalExpense[]>("/personal/expenses", { params: filters })
      .then((response) => response.data),

  expense: (expenseId: string) =>
    api
      .get<PersonalExpense>(`/personal/expenses/${expenseId}`)
      .then((response) => response.data),

  createExpense: (data: PersonalExpenseInput) =>
    api.post<PersonalExpense>("/personal/expenses", data).then((response) => response.data),

  updateExpense: (expenseId: string, data: PersonalExpenseInput) =>
    api
      .put<PersonalExpense>(`/personal/expenses/${expenseId}`, data)
      .then((response) => response.data),

  deleteExpense: (expenseId: string) => api.delete(`/personal/expenses/${expenseId}`),

  summary: (startDate?: string, endDate?: string) =>
    api
      .get<PersonalExpenseSummary>("/personal/summary", {
        params: { start_date: startDate, end_date: endDate },
      })
      .then((response) => response.data),
};
