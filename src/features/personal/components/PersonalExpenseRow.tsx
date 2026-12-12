import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { CategoryIcon } from "@/features/personal/components/CategoryIcon";
import type { PersonalCategory, PersonalExpense } from "@/types/api";
import { formatCurrency, formatDate } from "@/utils/format";

type Props = {
  expense: PersonalExpense;
  category?: PersonalCategory;
  onEdit: () => void;
  onDelete: () => void;
};

export function PersonalExpenseRow({ expense, category, onEdit, onDelete }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="group flex items-center gap-3 px-4 py-3.5 sm:px-5">
      <span
        className="flex size-10 shrink-0 items-center justify-center rounded-lg text-white"
        style={{ backgroundColor: category?.color ?? "#64748B" }}
      >
        <CategoryIcon name={category?.icon ?? null} className="size-4.5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-foreground">{expense.title}</p>
        <p className="truncate text-sm text-muted">
          {category?.name ?? "Other"} · {formatDate(expense.expense_date)}
        </p>
      </div>
      <p className="max-w-24 shrink-0 truncate text-sm font-bold tabular-nums text-foreground sm:max-w-none sm:text-base">
        {formatCurrency(expense.amount)}
      </p>
      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-foreground"
          aria-label={`Actions for ${expense.title}`}
        >
          <MoreVertical className="size-4" />
        </button>
        {menuOpen && (
          <div className="absolute right-0 top-10 z-20 w-32 overflow-hidden rounded-lg border border-border bg-white py-1 shadow-lg">
            <button type="button" onClick={() => { setMenuOpen(false); onEdit(); }} className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50">
              <Pencil className="size-4" /> Edit
            </button>
            <button type="button" onClick={() => { setMenuOpen(false); onDelete(); }} className="flex w-full items-center gap-2 px-3 py-2 text-sm text-danger hover:bg-red-50">
              <Trash2 className="size-4" /> Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
