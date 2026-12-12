import { useQuery } from "@tanstack/react-query";
import { Plus, ReceiptText, Tags, UsersRound, WalletCards } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState, ErrorState, PageLoader } from "@/components/ui/Feedback";
import { groupsApi } from "@/features/groups/api";
import { CategoryIcon } from "@/features/personal/components/CategoryIcon";
import { personalApi } from "@/features/personal/api";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/utils/error";
import { formatCurrency, formatDate } from "@/utils/format";

export function DashboardPage() {
  const { user } = useAuth();
  const summary = useQuery({
    queryKey: ["personal", "summary", "current-month"],
    queryFn: () => personalApi.summary(),
  });
  const expenses = useQuery({
    queryKey: ["personal", "expenses", "recent"],
    queryFn: () => personalApi.expenses({ limit: 5 }),
  });
  const categories = useQuery({
    queryKey: ["personal", "categories"],
    queryFn: personalApi.categories,
  });
  const groups = useQuery({ queryKey: ["groups"], queryFn: groupsApi.list });

  if (summary.isPending || expenses.isPending || categories.isPending || groups.isPending) {
    return <PageLoader />;
  }
  if (summary.isError || expenses.isError || categories.isError || groups.isError) {
    const error = summary.error || expenses.error || categories.error || groups.error;
    return <ErrorState message={getErrorMessage(error)} onRetry={() => {
      summary.refetch(); expenses.refetch(); categories.refetch(); groups.refetch();
    }} />;
  }

  const firstName = user?.full_name.split(" ")[0] ?? "there";
  const topCategory = summary.data.by_category[0];
  const categoryById = (id: string) => categories.data.find((item) => item.id === id);

  return (
    <div>
      <div className="mb-5 flex items-start justify-between gap-3 sm:mb-6">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-brand-700">Welcome back</p>
          <h1 className="mt-0.5 truncate text-2xl font-bold tracking-tight sm:text-3xl">Hello, {firstName}</h1>
          <p className="mt-1 hidden text-muted sm:block">A clear view of your personal and shared spending.</p>
        </div>
        <Link to="/expenses?new=1"><Button size="sm"><Plus className="size-4" /> <span className="hidden sm:inline">Add expense</span><span className="sm:hidden">Add</span></Button></Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(340px,0.55fr)]">
        <div className="space-y-4">
          <Card className="overflow-hidden border-0 bg-brand-800 text-white shadow-sm">
            <div className="grid gap-5 p-5 sm:grid-cols-[1fr_auto] sm:items-end sm:p-6">
              <div>
                <p className="text-sm font-medium text-brand-100">Your spending this month</p>
                <p className="mt-2 text-3xl font-bold tabular-nums sm:text-4xl">{formatCurrency(summary.data.total_amount)}</p>
                <p className="mt-2 text-sm text-brand-200">{summary.data.expense_count} transactions recorded</p>
              </div>
              <Link to="/expenses" className="w-fit rounded-lg bg-white/12 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20">View expenses</Link>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Metric icon={<ReceiptText className="size-5" />} label="Transactions" value={String(summary.data.expense_count)} tone="brand" />
            <Metric icon={<Tags className="size-5" />} label="Top category" value={topCategory?.category_name ?? "—"} tone="orange" />
            <Metric icon={<UsersRound className="size-5" />} label="Shared groups" value={String(groups.data.length)} tone="blue" className="col-span-2 sm:col-span-1" />
          </div>

          <Card className="overflow-hidden">
            <CardHeader title="Recent expenses" description="Your latest personal transactions." action={expenses.data.length ? <Link to="/expenses" className="text-sm font-semibold text-brand-700 hover:text-brand-800">View all</Link> : undefined} />
            {!expenses.data.length ? (
              <EmptyState icon={<ReceiptText />} title="No personal expenses yet" description="Add an expense to start tracking your monthly spending." action={<Link to="/expenses?new=1"><Button size="sm"><Plus className="size-4" /> Add expense</Button></Link>} />
            ) : (
              <div className="divide-y divide-border">
                {expenses.data.map((expense) => {
                  const category = categoryById(expense.category_id);
                  return (
                    <div key={expense.id} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg text-white" style={{ backgroundColor: category?.color ?? "#64748B" }}>
                        <CategoryIcon name={category?.icon ?? null} className="size-4.5" />
                      </span>
                      <div className="min-w-0 flex-1"><p className="truncate font-semibold">{expense.title}</p><p className="truncate text-sm text-muted">{category?.name ?? "Other"} · {formatDate(expense.expense_date)}</p></div>
                      <p className="shrink-0 font-bold tabular-nums">{formatCurrency(expense.amount)}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Spending by category" />
            {!summary.data.by_category.length ? (
              <EmptyState title="No insights yet" description="Your category breakdown will appear here." />
            ) : (
              <div className="space-y-4 p-4 sm:p-5">
                {summary.data.by_category.slice(0, 5).map((item) => {
                  const percent = Number(summary.data.total_amount) ? (Number(item.amount) / Number(summary.data.total_amount)) * 100 : 0;
                  return (
                    <div key={item.category_id}>
                      <div className="mb-1.5 flex items-center justify-between gap-3 text-sm"><span className="truncate font-medium">{item.category_name}</span><span className="font-semibold tabular-nums">{formatCurrency(item.amount)}</span></div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${percent}%`, backgroundColor: item.color }} /></div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader title="Shared groups" description="Expenses you manage with others." action={<Link to="/groups" className="text-sm font-semibold text-brand-700">View all</Link>} />
            {!groups.data.length ? (
              <EmptyState icon={<UsersRound />} title="No shared groups" description="Create a group when you need to split costs with others." />
            ) : (
              <div className="divide-y divide-border">
                {groups.data.slice(0, 4).map((group) => (
                  <Link key={group.id} to={`/groups/${group.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 sm:px-5">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><WalletCards className="size-4" /></span>
                    <div className="min-w-0 flex-1"><p className="truncate font-semibold">{group.name}</p><p className="text-sm text-muted">{group.member_count} members</p></div>
                    <span className="text-xs font-semibold uppercase text-muted">{group.currency}</span>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function Metric({ icon, label, value, tone, className = "" }: { icon: React.ReactNode; label: string; value: string; tone: "brand" | "orange" | "blue"; className?: string }) {
  const colors = { brand: "bg-brand-50 text-brand-700", orange: "bg-orange-50 text-orange-700", blue: "bg-blue-50 text-blue-700" };
  return <Card className={`p-4 sm:p-5 ${className}`}><span className={`flex size-9 items-center justify-center rounded-lg ${colors[tone]}`}>{icon}</span><p className="mt-3 truncate text-xl font-bold">{value}</p><p className="mt-0.5 text-sm text-muted">{label}</p></Card>;
}
