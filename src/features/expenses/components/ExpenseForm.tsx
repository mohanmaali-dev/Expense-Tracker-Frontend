import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { categoriesApi } from "@/features/categories/api";
import type { ExpenseInput } from "@/features/expenses/api";
import { groupsApi } from "@/features/groups/api";
import type { SplitType } from "@/types/api";
import { today } from "@/utils/format";

export function ExpenseForm({ groupId, onSubmit, loading, onCancel }: { groupId: string; onSubmit: (data: ExpenseInput) => Promise<void>; loading: boolean; onCancel: () => void }) {
  const members = useQuery({ queryKey: ["groups", groupId, "members"], queryFn: () => groupsApi.members(groupId) });
  const categories = useQuery({ queryKey: ["groups", groupId, "categories"], queryFn: () => categoriesApi.list(groupId) });
  const [title, setTitle] = useState(""); const [description, setDescription] = useState(""); const [amount, setAmount] = useState(""); const [date, setDate] = useState(today());
  const [categoryId, setCategoryId] = useState(""); const [paidBy, setPaidBy] = useState(""); const [splitType, setSplitType] = useState<SplitType>("equal");
  const [selected, setSelected] = useState<string[]>([]); const [values, setValues] = useState<Record<string, string>>({}); const [error, setError] = useState("");
  const activeCategories = useMemo(() => categories.data?.filter((item) => item.is_active) ?? [], [categories.data]);
  const toggle = (id: string) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setError("");
    if (!title.trim() || !amount || !categoryId || !paidBy || !selected.length) return setError("Complete all required fields and select at least one participant.");
    const splits = selected.map((user_id) => ({ user_id, value: splitType === "equal" ? null : Number(values[user_id] || 0) }));
    if (splitType === "exact" && Math.abs(splits.reduce((sum, item) => sum + Number(item.value), 0) - Number(amount)) > 0.01) return setError("Exact split values must add up to the expense amount.");
    if (splitType === "percentage" && Math.abs(splits.reduce((sum, item) => sum + Number(item.value), 0) - 100) > 0.01) return setError("Percentage split values must add up to 100.");
    await onSubmit({ title: title.trim(), description: description || null, amount: Number(amount), expense_date: date, category_id: categoryId, paid_by: paidBy, split_type: splitType, splits });
  };
  return (
    <form className="space-y-4" onSubmit={submit}>
      <Input label="Expense title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Dinner, hotel, groceries…" required />
      <div className="grid gap-4 sm:grid-cols-2"><Input label="Amount" type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required /><Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></div>
      <div className="grid gap-4 sm:grid-cols-2"><Select label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required><option value="">Select category</option>{activeCategories.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</Select><Select label="Paid by" value={paidBy} onChange={(e) => setPaidBy(e.target.value)} required><option value="">Select member</option>{members.data?.map((item) => <option value={item.user_id} key={item.user_id}>{item.full_name}</option>)}</Select></div>
      <Textarea label="Note (optional)" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Add useful details" />
      <Select label="Split method" value={splitType} onChange={(e) => setSplitType(e.target.value as SplitType)}><option value="equal">Split equally</option><option value="exact">Exact amounts</option><option value="percentage">By percentage</option></Select>
      <fieldset><legend className="mb-2 text-sm font-medium">Participants</legend><div className="max-h-52 space-y-2 overflow-y-auto rounded-xl border border-border p-2">{members.data?.map((member) => <label key={member.user_id} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-slate-50"><input type="checkbox" className="size-4 accent-brand-700" checked={selected.includes(member.user_id)} onChange={() => toggle(member.user_id)} /><span className="min-w-0 flex-1 truncate text-sm font-medium">{member.full_name}</span>{selected.includes(member.user_id) && splitType !== "equal" && <input aria-label={`${splitType} for ${member.full_name}`} className="w-24 rounded-lg border border-border px-2 py-1.5 text-right text-sm" type="number" min="0" step="0.01" placeholder={splitType === "percentage" ? "%" : "Amount"} value={values[member.user_id] ?? ""} onChange={(e) => setValues({ ...values, [member.user_id]: e.target.value })} />}</label>)}</div></fieldset>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-danger">{error}</p>}
      <div className="flex justify-end gap-3 pt-2"><Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button><Button type="submit" loading={loading}>Save expense</Button></div>
    </form>
  );
}
