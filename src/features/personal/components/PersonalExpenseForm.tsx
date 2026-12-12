import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import { personalApi, type PersonalExpenseInput } from "@/features/personal/api";
import type { PersonalExpense } from "@/types/api";
import { today } from "@/utils/format";

type Props = {
  expense?: PersonalExpense | null;
  onSubmit: (data: PersonalExpenseInput) => Promise<unknown>;
  onCancel: () => void;
  loading: boolean;
};

export function PersonalExpenseForm({ expense, onSubmit, onCancel, loading }: Props) {
  const categories = useQuery({
    queryKey: ["personal", "categories"],
    queryFn: personalApi.categories,
  });
  const [title, setTitle] = useState(expense?.title ?? "");
  const [amount, setAmount] = useState(expense?.amount ?? "");
  const [expenseDate, setExpenseDate] = useState(expense?.expense_date ?? today());
  const [categoryId, setCategoryId] = useState(expense?.category_id ?? "");
  const [description, setDescription] = useState(expense?.description ?? "");
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!title.trim() || !amount || !categoryId) {
      setError("Enter a title, amount, and category.");
      return;
    }
    await onSubmit({
      title: title.trim(),
      amount: Number(amount),
      expense_date: expenseDate,
      category_id: categoryId,
      description: description.trim() || null,
    });
  };

  return (
    <form className="space-y-4" onSubmit={submit}>
      <label className="block" htmlFor="personal-expense-amount">
        <span className="mb-1.5 block text-sm font-medium text-foreground">Amount</span>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-lg font-semibold text-muted">₹</span>
          <input
            id="personal-expense-amount"
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="0.00"
            className="min-h-13 w-full rounded-lg border border-border bg-white py-2.5 pr-3.5 pl-9 text-xl font-bold tabular-nums text-foreground shadow-sm placeholder:font-medium placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-3 focus:ring-brand-100"
            required
          />
        </div>
      </label>
      <Input
        label="What did you spend on?"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Groceries, fuel, lunch…"
        maxLength={160}
        required
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Category"
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          required
        >
          <option value="">Select category</option>
          {categories.data?.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </Select>
        <Input
          label="Date"
          type="date"
          value={expenseDate}
          onChange={(event) => setExpenseDate(event.target.value)}
          required
        />
      </div>
      <Textarea
        label="Note (optional)"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Add a short note"
        maxLength={2000}
      />
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-danger">{error}</p>}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{expense ? "Save changes" : "Add expense"}</Button>
      </div>
    </form>
  );
}
