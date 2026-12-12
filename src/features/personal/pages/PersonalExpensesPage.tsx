import { useMutation, useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Plus, ReceiptText, Settings2, Tags } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState, ErrorState, PageLoader } from "@/components/ui/Feedback";
import { Modal } from "@/components/ui/Modal";
import { CategoryManager } from "@/features/personal/components/CategoryManager";
import { PersonalExpenseForm } from "@/features/personal/components/PersonalExpenseForm";
import { PersonalExpenseRow } from "@/features/personal/components/PersonalExpenseRow";
import { personalApi, type PersonalExpenseInput } from "@/features/personal/api";
import { queryClient } from "@/lib/queryClient";
import type { PersonalExpense } from "@/types/api";
import { getErrorMessage } from "@/utils/error";
import { formatCurrency, today } from "@/utils/format";

function monthRange(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  const lastDay = new Date(year, monthNumber, 0).getDate();
  return { start: `${month}-01`, end: `${month}-${String(lastDay).padStart(2, "0")}` };
}

function shiftMonth(month: string, amount: number) {
  const [year, monthNumber] = month.split("-").map(Number);
  const date = new Date(year, monthNumber - 1 + amount, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(
    new Date(year, monthNumber - 1, 1),
  );
}

export function PersonalExpensesPage() {
  const [params, setParams] = useSearchParams();
  const [month, setMonth] = useState(today().slice(0, 7));
  const [editing, setEditing] = useState<PersonalExpense | null>(null);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const range = useMemo(() => monthRange(month), [month]);
  const createOpen = params.get("new") === "1";

  const categories = useQuery({ queryKey: ["personal", "categories"], queryFn: personalApi.categories });
  const expenses = useQuery({
    queryKey: ["personal", "expenses", range.start, range.end],
    queryFn: () => personalApi.expenses({ start_date: range.start, end_date: range.end, limit: 100 }),
  });
  const summary = useQuery({
    queryKey: ["personal", "summary", range.start, range.end],
    queryFn: () => personalApi.summary(range.start, range.end),
  });

  const closeCreate = () => setParams({}, { replace: true });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["personal"] });
  const create = useMutation({
    mutationFn: personalApi.createExpense,
    onSuccess: () => { refresh(); closeCreate(); toast.success("Expense added"); },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: PersonalExpenseInput }) => personalApi.updateExpense(id, data),
    onSuccess: () => { refresh(); setEditing(null); toast.success("Expense updated"); },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
  const remove = useMutation({
    mutationFn: personalApi.deleteExpense,
    onSuccess: () => { refresh(); toast.success("Expense deleted"); },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const categoryById = (id: string) => categories.data?.find((item) => item.id === id);
  const maxCategory = Math.max(...(summary.data?.by_category.map((item) => Number(item.amount)) ?? [0]));

  return (
    <div>
      <div className="mb-5 flex items-start justify-between gap-3 sm:mb-6">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-brand-700">Personal spending</p>
          <h1 className="mt-0.5 truncate text-2xl font-bold tracking-tight sm:text-3xl">My expenses</h1>
          <p className="mt-1 hidden text-muted sm:block">Track where your money goes each month.</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="secondary" size="sm" onClick={() => setCategoriesOpen(true)}>
            <Tags className="size-4" /><span className="hidden sm:inline">Categories</span>
          </Button>
          <Button size="sm" onClick={() => setParams({ new: "1" })}>
            <Plus className="size-4" /> <span className="hidden sm:inline">Add expense</span><span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between rounded-lg border border-border bg-white p-1.5 sm:w-fit">
        <button type="button" className="rounded-md p-2 text-muted hover:bg-slate-100" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Previous month"><ChevronLeft className="size-4" /></button>
        <span className="min-w-40 text-center text-sm font-semibold">{monthLabel(month)}</span>
        <button type="button" className="rounded-md p-2 text-muted hover:bg-slate-100" onClick={() => setMonth(shiftMonth(month, 1))} aria-label="Next month"><ChevronRight className="size-4" /></button>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.75fr)]">
        <Card className="overflow-hidden">
          <CardHeader title="Transactions" description={`${expenses.data?.length ?? 0} expenses in ${monthLabel(month)}`} />
          {expenses.isPending ? <PageLoader /> : expenses.isError ? (
            <ErrorState message={getErrorMessage(expenses.error)} onRetry={() => expenses.refetch()} />
          ) : !expenses.data.length ? (
            <EmptyState icon={<ReceiptText />} title="No expenses this month" description="Add your first expense to start seeing your spending summary." action={<Button size="sm" onClick={() => setParams({ new: "1" })}><Plus className="size-4" /> Add expense</Button>} />
          ) : (
            <div className="divide-y divide-border">
              {expenses.data.map((expense) => (
                <PersonalExpenseRow
                  key={expense.id}
                  expense={expense}
                  category={categoryById(expense.category_id)}
                  onEdit={() => setEditing(expense)}
                  onDelete={() => window.confirm(`Delete ${expense.title}?`) && remove.mutate(expense.id)}
                />
              ))}
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card className="bg-brand-800 p-5 text-white shadow-none">
            <p className="text-sm font-medium text-brand-100">Spent this month</p>
            <p className="mt-2 text-3xl font-bold tabular-nums">{formatCurrency(summary.data?.total_amount ?? 0)}</p>
            <p className="mt-1 text-sm text-brand-200">Across {summary.data?.expense_count ?? 0} transactions</p>
          </Card>
          <Card>
            <CardHeader title="By category" action={<Settings2 className="size-4 text-muted" />} />
            {summary.isPending ? <PageLoader /> : summary.isError ? (
              <ErrorState message={getErrorMessage(summary.error)} />
            ) : !summary.data.by_category.length ? (
              <EmptyState title="Nothing to show" description="Category insights appear after you add expenses." />
            ) : (
              <div className="space-y-4 p-4 sm:p-5">
                {summary.data.by_category.map((item) => (
                  <div key={item.category_id}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <span className="truncate font-medium">{item.category_name}</span>
                      <span className="shrink-0 font-semibold tabular-nums">{formatCurrency(item.amount)}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full" style={{ backgroundColor: item.color, width: `${maxCategory ? Math.max(8, (Number(item.amount) / maxCategory) * 100) : 0}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Modal open={createOpen} onClose={closeCreate} title="Add personal expense" description="This expense is private and is not shared with a group.">
        <PersonalExpenseForm onSubmit={(data) => create.mutateAsync(data)} onCancel={closeCreate} loading={create.isPending} />
      </Modal>
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit expense">
        {editing && <PersonalExpenseForm expense={editing} onSubmit={(data) => update.mutateAsync({ id: editing.id, data })} onCancel={() => setEditing(null)} loading={update.isPending} />}
      </Modal>
      <Modal open={categoriesOpen} onClose={() => setCategoriesOpen(false)} title="Personal categories" description="Organize spending with categories that only you can use.">
        <CategoryManager />
      </Modal>
    </div>
  );
}
