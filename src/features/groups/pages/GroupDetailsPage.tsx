import { useQuery } from "@tanstack/react-query";
import { UsersRound } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { ErrorState, PageLoader } from "@/components/ui/Feedback";
import { CategoriesPanel } from "@/features/categories/components/CategoriesPanel";
import { ExpensesPanel } from "@/features/expenses/components/ExpensesPanel";
import { MembersPanel } from "@/features/groups/components/MembersPanel";
import { groupsApi } from "@/features/groups/api";
import { BalancesPanel } from "@/features/settlements/components/BalancesPanel";
import { getErrorMessage } from "@/utils/error";
import { cn } from "@/utils/styles";

type Tab = "expenses" | "balances" | "members" | "categories";
const tabs: { key: Tab; label: string }[] = [{ key: "expenses", label: "Expenses" }, { key: "balances", label: "Balances" }, { key: "members", label: "Members" }, { key: "categories", label: "Categories" }];

export function GroupDetailsPage() {
  const { groupId = "" } = useParams(); const [tab, setTab] = useState<Tab>("expenses");
  const group = useQuery({ queryKey: ["groups", groupId], queryFn: () => groupsApi.get(groupId), enabled: Boolean(groupId) });
  if (group.isPending) return <PageLoader />;
  if (group.isError) return <ErrorState message={getErrorMessage(group.error)} onRetry={() => group.refetch()} />;
  return (
    <div>
      <div className="mb-4 text-sm text-muted"><Link to="/groups" className="font-medium hover:text-brand-700">Groups</Link><span className="mx-2">/</span><span>{group.data.name}</span></div>
      <div><div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{group.data.name}</h1><Badge tone="brand">{group.data.current_user_role}</Badge></div><p className="mt-1 max-w-2xl text-muted">{group.data.description || "Shared expenses and balances for this group."}</p><p className="mt-2 flex items-center gap-1.5 text-sm text-muted"><UsersRound className="size-4" /> {group.data.member_count} members · {group.data.currency}</p></div>
      <div className="my-5"><div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 sm:grid-cols-4">{tabs.map((item) => <button key={item.key} onClick={() => setTab(item.key)} className={cn("min-w-0 rounded-md px-2 py-2 text-sm font-semibold", tab === item.key ? "bg-white text-brand-800 shadow-sm" : "text-muted hover:text-foreground")}>{item.label}</button>)}</div></div>
      {tab === "expenses" && <ExpensesPanel group={group.data} />}{tab === "balances" && <BalancesPanel group={group.data} />}{tab === "members" && <MembersPanel group={group.data} />}{tab === "categories" && <CategoriesPanel group={group.data} />}
    </div>
  );
}
