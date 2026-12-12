import { useMutation, useQuery } from "@tanstack/react-query";
import { Plus, Receipt, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState, ErrorState, PageLoader } from "@/components/ui/Feedback";
import { Modal } from "@/components/ui/Modal";
import { categoriesApi } from "@/features/categories/api";
import { expensesApi, type ExpenseInput } from "@/features/expenses/api";
import { ExpenseForm } from "@/features/expenses/components/ExpenseForm";
import { groupsApi } from "@/features/groups/api";
import { queryClient } from "@/lib/queryClient";
import type { Group } from "@/types/api";
import { getErrorMessage } from "@/utils/error";
import { formatCurrency, formatDate } from "@/utils/format";

export function ExpensesPanel({ group, compact = false }: { group: Group; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const expenses = useQuery({ queryKey: ["groups", group.id, "expenses"], queryFn: () => expensesApi.list(group.id) });
  const members = useQuery({ queryKey: ["groups", group.id, "members"], queryFn: () => groupsApi.members(group.id) });
  const categories = useQuery({ queryKey: ["groups", group.id, "categories"], queryFn: () => categoriesApi.list(group.id) });
  const create = useMutation({ mutationFn: (data: ExpenseInput) => expensesApi.create(group.id, data), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["groups", group.id, "expenses"] }); queryClient.invalidateQueries({ queryKey: ["groups", group.id, "balances"] }); setOpen(false); toast.success("Expense added"); }, onError: (e) => toast.error(getErrorMessage(e)) });
  const remove = useMutation({ mutationFn: (id: string) => expensesApi.remove(group.id, id), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["groups", group.id, "expenses"] }); queryClient.invalidateQueries({ queryKey: ["groups", group.id, "balances"] }); toast.success("Expense deleted"); }, onError: (e) => toast.error(getErrorMessage(e)) });
  const submit = async (data: ExpenseInput) => { await create.mutateAsync(data); };
  const shown = compact ? expenses.data?.slice(0, 5) : expenses.data;
  const memberName = (id: string) => members.data?.find((item) => item.user_id === id)?.full_name ?? "Unknown member";
  const category = (id: string) => categories.data?.find((item) => item.id === id);
  return (
    <Card>
      <CardHeader title={compact ? "Recent expenses" : "Expenses"} description={compact ? "Latest activity in this group." : "All spending recorded for this group."} action={<Button size="sm" onClick={() => setOpen(true)}><Plus className="size-4" /> Add expense</Button>} />
      {expenses.isPending ? <PageLoader /> : expenses.isError ? <ErrorState message={getErrorMessage(expenses.error)} onRetry={() => expenses.refetch()} /> : !shown?.length ? <EmptyState icon={<Receipt />} title="No expenses yet" description="Add the first expense and choose how to split it." action={<Button size="sm" onClick={() => setOpen(true)}><Plus className="size-4" /> Add expense</Button>} /> : <div className="divide-y divide-border">{shown.map((expense) => { const item = category(expense.category_id); return <div key={expense.id} className="flex min-w-0 items-center gap-3 px-4 py-3.5 sm:px-5"><span className="flex size-10 shrink-0 items-center justify-center rounded-lg text-white" style={{ backgroundColor: item?.color ?? "#64748B" }}><Receipt className="size-4" /></span><div className="min-w-0 flex-1"><p className="truncate font-semibold">{expense.title}</p><p className="truncate text-sm text-muted">Paid by {memberName(expense.paid_by)} · {formatDate(expense.expense_date)}</p></div><div className="max-w-24 shrink-0 text-right sm:max-w-none"><p className="truncate text-sm font-bold sm:text-base">{formatCurrency(expense.amount, group.currency)}</p><p className="truncate text-xs text-muted">{item?.name ?? "Category"}</p></div>{!compact && <button className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-danger" onClick={() => window.confirm(`Delete ${expense.title}?`) && remove.mutate(expense.id)} aria-label={`Delete ${expense.title}`}><Trash2 className="size-4" /></button>}</div>; })}</div>}
      <Modal open={open} onClose={() => setOpen(false)} title="Add an expense" description="Record the payment and choose how everyone shares it."><ExpenseForm groupId={group.id} onSubmit={submit} loading={create.isPending} onCancel={() => setOpen(false)} /></Modal>
    </Card>
  );
}
