import { useMutation, useQuery } from "@tanstack/react-query";
import { Archive, Plus, Tags } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, PageLoader } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/FormFields";
import { CategoryIcon } from "@/features/personal/components/CategoryIcon";
import { personalApi } from "@/features/personal/api";
import { queryClient } from "@/lib/queryClient";
import { getErrorMessage } from "@/utils/error";

const colors = ["#0F766E", "#2563EB", "#7C3AED", "#DB2777", "#EA580C", "#65A30D", "#64748B"];

export function CategoryManager() {
  const [name, setName] = useState("");
  const [color, setColor] = useState(colors[0]);
  const categories = useQuery({
    queryKey: ["personal", "categories"],
    queryFn: personalApi.categories,
  });
  const create = useMutation({
    mutationFn: personalApi.createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["personal", "categories"] });
      setName("");
      toast.success("Category created");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
  const archive = useMutation({
    mutationFn: personalApi.archiveCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["personal"] });
      toast.success("Category archived");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim()) create.mutate({ name: name.trim(), color });
  };

  return (
    <div className="space-y-5">
      <form onSubmit={submit} className="rounded-lg border border-border bg-slate-50 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              label="New category"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Education"
              maxLength={60}
            />
          </div>
          <Button type="submit" loading={create.isPending} disabled={!name.trim()}>
            <Plus className="size-4" /> Add
          </Button>
        </div>
        <fieldset className="mt-3">
          <legend className="mb-2 text-sm font-medium">Color</legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((value) => (
              <button
                type="button"
                key={value}
                aria-label={`Use color ${value}`}
                onClick={() => setColor(value)}
                className={`size-8 rounded-full border-2 ${color === value ? "border-slate-700" : "border-white"}`}
                style={{ backgroundColor: value }}
              />
            ))}
          </div>
        </fieldset>
      </form>

      {categories.isPending ? <PageLoader /> : categories.isError ? (
        <ErrorState message={getErrorMessage(categories.error)} onRetry={() => categories.refetch()} />
      ) : !categories.data.length ? (
        <EmptyState icon={<Tags />} title="No categories" description="Add a category for your personal expenses." />
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
          {categories.data.map((category) => (
            <div key={category.id} className="flex items-center gap-3 bg-white px-4 py-3">
              <span
                className="flex size-9 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: category.color }}
              >
                <CategoryIcon name={category.icon} className="size-4" />
              </span>
              <span className="min-w-0 flex-1 truncate font-medium">{category.name}</span>
              <button
                type="button"
                className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-danger"
                onClick={() => window.confirm(`Archive ${category.name}? Existing expenses will keep it.`) && archive.mutate(category.id)}
                aria-label={`Archive ${category.name}`}
              >
                <Archive className="size-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
