import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowRight, HandCoins, Plus, Scale } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState, ErrorState, PageLoader } from "@/components/ui/Feedback";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { Modal } from "@/components/ui/Modal";
import { groupsApi } from "@/features/groups/api";
import { settlementsApi } from "@/features/settlements/api";
import { queryClient } from "@/lib/queryClient";
import type { Group } from "@/types/api";
import { getErrorMessage } from "@/utils/error";
import { formatCurrency, today } from "@/utils/format";

export function BalancesPanel({ group }: { group: Group }) {
  const [open, setOpen] = useState(false); const [paidBy, setPaidBy] = useState(""); const [paidTo, setPaidTo] = useState(""); const [amount, setAmount] = useState(""); const [date, setDate] = useState(today()); const [note, setNote] = useState("");
  const balances = useQuery({ queryKey: ["groups", group.id, "balances"], queryFn: () => settlementsApi.balances(group.id) });
  const members = useQuery({ queryKey: ["groups", group.id, "members"], queryFn: () => groupsApi.members(group.id) });
  const create = useMutation({ mutationFn: () => settlementsApi.create(group.id, { paid_by: paidBy, paid_to: paidTo, amount: Number(amount), settlement_date: date, note: note || null }), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["groups", group.id, "balances"] }); queryClient.invalidateQueries({ queryKey: ["groups", group.id, "settlements"] }); setOpen(false); setAmount(""); setNote(""); toast.success("Settlement recorded"); }, onError: (e) => toast.error(getErrorMessage(e)) });
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[0.85fr_1.15fr]">
      <Card><CardHeader title="Member balances" description="Positive means they should receive money." />{balances.isPending ? <PageLoader /> : balances.isError ? <ErrorState message={getErrorMessage(balances.error)} onRetry={() => balances.refetch()} /> : <div className="divide-y divide-border">{balances.data.balances.map((item) => { const value = Number(item.balance); return <div className="flex items-center gap-3 px-5 py-4" key={item.user_id}><Avatar name={item.full_name} /><span className="flex-1 font-medium">{item.full_name}</span><span className={`font-bold ${value > 0 ? "text-success" : value < 0 ? "text-danger" : "text-muted"}`}>{formatCurrency(item.balance, balances.data.currency)}</span></div>; })}</div>}</Card>
      <Card><CardHeader title="Suggested repayments" description="The simplest way to settle the group." action={<Button size="sm" onClick={() => setOpen(true)}><Plus className="size-4" /> Record payment</Button>} />{balances.isPending ? <PageLoader /> : !balances.data?.simplified_debts.length ? <EmptyState icon={<Scale />} title="Everyone is settled" description="There are no outstanding balances in this group." /> : <div className="space-y-3 p-4 sm:p-5">{balances.data.simplified_debts.map((debt, index) => <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-slate-50 p-4" key={`${debt.from_user_id}-${debt.to_user_id}-${index}`}><span className="font-semibold">{debt.from_user_name}</span><ArrowRight className="size-4 text-muted" /><span className="font-semibold">{debt.to_user_name}</span><span className="ml-auto font-bold text-brand-800">{formatCurrency(debt.amount, balances.data.currency)}</span></div>)}</div>}</Card>
      <Modal open={open} onClose={() => setOpen(false)} title="Record a payment" description="Use this when one member pays another to settle their balance."><form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (paidBy === paidTo) return toast.error("Payer and receiver must be different"); create.mutate(); }}><Select label="Paid by" value={paidBy} onChange={(e) => setPaidBy(e.target.value)} required><option value="">Select member</option>{members.data?.map((item) => <option key={item.user_id} value={item.user_id}>{item.full_name}</option>)}</Select><Select label="Paid to" value={paidTo} onChange={(e) => setPaidTo(e.target.value)} required><option value="">Select member</option>{members.data?.map((item) => <option key={item.user_id} value={item.user_id}>{item.full_name}</option>)}</Select><div className="grid gap-4 sm:grid-cols-2"><Input label="Amount" type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required /><Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></div><Textarea label="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} /><div className="flex justify-end gap-3"><Button variant="ghost" type="button" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" loading={create.isPending}><HandCoins className="size-4" /> Record payment</Button></div></form></Modal>
    </div>
  );
}
