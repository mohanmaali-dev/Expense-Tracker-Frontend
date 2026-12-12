import { useMutation, useQuery } from "@tanstack/react-query";
import { Plus, Tags, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState, ErrorState, PageLoader } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/FormFields";
import { Modal } from "@/components/ui/Modal";
import { categoriesApi } from "@/features/categories/api";
import { queryClient } from "@/lib/queryClient";
import type { Group } from "@/types/api";
import { getErrorMessage } from "@/utils/error";

const colors = ["#0F766E", "#2563EB", "#7C3AED", "#DB2777", "#EA580C", "#65A30D", "#64748B"];

export function CategoriesPanel({ group }: { group: Group }) {
  const canManage = group.current_user_role !== "member";
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState(colors[0]);
  const categories = useQuery({ queryKey: ["groups", group.id, "categories"], queryFn: () => categoriesApi.list(group.id) });
  const create = useMutation({ mutationFn: () => categoriesApi.create(group.id, { name, color }), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["groups", group.id, "categories"] }); setOpen(false); setName(""); toast.success("Category created"); }, onError: (e) => toast.error(getErrorMessage(e)) });
  const archive = useMutation({ mutationFn: (id: string) => categoriesApi.archive(group.id, id), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["groups", group.id, "categories"] }); toast.success("Category archived"); }, onError: (e) => toast.error(getErrorMessage(e)) });
  return (
    <Card>
      <CardHeader title="Categories" description="Use categories to keep spending organized." action={canManage ? <Button size="sm" onClick={() => setOpen(true)}><Plus className="size-4" /> New category</Button> : undefined} />
      {categories.isPending ? <PageLoader /> : categories.isError ? <ErrorState message={getErrorMessage(categories.error)} onRetry={() => categories.refetch()} /> : !categories.data.length ? <EmptyState icon={<Tags />} title="No categories" description="Create a category to organize group expenses." /> : <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">{categories.data.map((category) => <div key={category.id} className="flex items-center gap-3 rounded-lg border border-border p-3.5"><span className="size-3 rounded-full" style={{ backgroundColor: category.color }} /><span className="flex-1 font-medium">{category.name}</span>{!category.is_active && <span className="text-xs text-muted">Archived</span>}{canManage && category.is_active && <button className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-danger" aria-label={`Archive ${category.name}`} onClick={() => window.confirm(`Archive ${category.name}? Existing expenses will keep it.`) && archive.mutate(category.id)}><Trash2 className="size-4" /></button>}</div>)}</div>}
      <Modal open={open} onClose={() => setOpen(false)} title="Create a category">
        <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); create.mutate(); }}><Input label="Category name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} placeholder="Entertainment" /><fieldset><legend className="mb-2 text-sm font-medium">Color</legend><div className="flex flex-wrap gap-3">{colors.map((value) => <button type="button" key={value} aria-label={`Select color ${value}`} onClick={() => setColor(value)} className={`size-9 rounded-full border-4 ${color === value ? "border-slate-300" : "border-white"}`} style={{ backgroundColor: value }} />)}</div></fieldset><div className="flex justify-end gap-3"><Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" loading={create.isPending}>Create category</Button></div></form>
      </Modal>
    </Card>
  );
}
